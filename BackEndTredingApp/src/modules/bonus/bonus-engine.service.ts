import { UserModel } from '../user/user.model';
import { PromoCodeModel } from '../promo/promo.model';
import { PromoUsageModel } from '../promo/promo-usage.model';
import { AccountType } from '../transaction/transaction.model';

interface BonusCalculation {
  bonusAmount: number;
  wageringRequired: number;
  promoCodeId: string;
}

interface WageringStatus {
  required: number;
  completed: number;
  remaining: number;
  percentage: number;
  isComplete: boolean;
}

interface WithdrawalEligibility {
  allowed: boolean;
  reason?: string;
  wageringStatus?: WageringStatus;
}

/**
 * Bonus Engine - Isolated Bonus & Wagering Logic
 * 
 * Responsibilities:
 * 1. Calculate bonus amounts
 * 2. Manage wagering requirements
 * 3. Validate withdrawal eligibility
 * 4. Unlock bonuses when wagering complete
 */
export class BonusEngine {
  /**
   * Apply bonus on deposit
   * Returns bonus calculation or null if no bonus applicable
   */
  async applyDepositBonus(
    userId: string,
    depositAmount: number,
    promoCode?: string
  ): Promise<BonusCalculation | null> {
    try {
      if (!promoCode) {
        return null;
      }

      const promo = await PromoCodeModel.findOne({
        code: promoCode.toUpperCase(),
        status: 'ACTIVE',
      });

      if (!promo) {
        throw new Error('Invalid or inactive promo code');
      }

      // Validate promo code timing
      const now = new Date();
      if (promo.validFrom && now < promo.validFrom) {
        throw new Error('Promo code not yet valid');
      }
      if (promo.validUntil && now > promo.validUntil) {
        throw new Error('Promo code has expired');
      }

      // Validate deposit amount
      if (depositAmount < promo.minDeposit) {
        throw new Error(`Minimum deposit for this promo code is ${promo.minDeposit}`);
      }
      if (promo.maxDeposit && depositAmount > promo.maxDeposit) {
        throw new Error(`Maximum deposit for this promo code is ${promo.maxDeposit}`);
      }

      // Check user usage limit
      const usageCount = await PromoUsageModel.countDocuments({
        userId,
        promoCodeId: promo._id.toString(),
      });

      if (usageCount >= promo.usageLimit) {
        throw new Error('You have already used this promo code the maximum number of times');
      }

      // Check first deposit requirement
      if (promo.isFirstDepositOnly) {
        const user = await UserModel.findById(userId);
        if (user && user.totalDeposited > 0) {
          throw new Error('This promo code is only valid for first deposits');
        }
      }

      // Check total usage limit
      if (promo.totalUsageLimit && promo.totalUsageCount >= promo.totalUsageLimit) {
        throw new Error('This promo code has reached its usage limit');
      }

      // Calculate bonus
      let bonusAmount = (depositAmount * promo.bonusPercentage) / 100;
      if (promo.maxBonusAmount && bonusAmount > promo.maxBonusAmount) {
        bonusAmount = promo.maxBonusAmount;
      }

      const wageringRequired = bonusAmount * promo.wageringMultiplier;

      // Update promo usage count
      promo.totalUsageCount += 1;
      await promo.save();

      // Create promo usage record
      await PromoUsageModel.create({
        userId,
        promoCodeId: promo._id.toString(),
        code: promo.code,
        depositAmount,
        bonusAmount,
        wageringRequired,
        wageringCompleted: 0,
        isWageringComplete: false,
      });

      return {
        bonusAmount,
        wageringRequired,
        promoCodeId: promo._id.toString(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Calculate wagering requirement for a bonus amount
   */
  calculateWagering(bonusAmount: number, multiplier: number): number {
    return bonusAmount * multiplier;
  }

  /**
   * Update wagering progress
   * Returns true if wagering is now complete
   */
  async updateWagering(userId: string, tradeAmount: number): Promise<boolean> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Only update if there's wagering required
      if (user.wageringRequired === 0) {
        return false;
      }

      user.wageringCompleted += tradeAmount;

      const isComplete = user.wageringCompleted >= user.wageringRequired;

      await user.save();

      // Update promo usage records
      await PromoUsageModel.updateMany(
        { userId, isWageringComplete: false },
        {
          $inc: { wageringCompleted: tradeAmount },
        }
      );

      return isComplete;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if wagering is complete
   */
  async isWageringComplete(userId: string): Promise<boolean> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        return false;
      }

      return (
        user.wageringRequired > 0 &&
        user.wageringCompleted >= user.wageringRequired
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get wagering status for user
   */
  async getWageringStatus(userId: string): Promise<WageringStatus> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const required = user.wageringRequired;
      const completed = user.wageringCompleted;
      const remaining = Math.max(0, required - completed);
      const percentage = required > 0 ? (completed / required) * 100 : 0;
      const isComplete = completed >= required && required > 0;

      return {
        required,
        completed,
        remaining,
        percentage: Math.min(100, percentage),
        isComplete,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Unlock bonus - convert to deposit wallet
   * Called when wagering is complete
   */
  async unlockBonus(userId: string): Promise<number> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const bonusToConvert = user.pendingBonusConversion;

      if (bonusToConvert === 0) {
        return 0;
      }

      // Move bonus to deposit wallet
      user.depositBalance += bonusToConvert;
      user.bonusBalance -= bonusToConvert;
      user.pendingBonusConversion = 0;
      user.wageringRequired = 0;
      user.wageringCompleted = 0;

      await user.save();

      // Mark promo usage as complete
      await PromoUsageModel.updateMany(
        { userId, isWageringComplete: false },
        {
          isWageringComplete: true,
          completedAt: new Date(),
        }
      );

      return bonusToConvert;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if user can withdraw
   * Comprehensive validation including wagering requirements
   */
  async canWithdraw(
    userId: string,
    amount: number,
    accountType: AccountType
  ): Promise<WithdrawalEligibility> {
    try {
      // Demo accounts cannot withdraw
      if (accountType === AccountType.DEMO) {
        return {
          allowed: false,
          reason: 'Cannot withdraw from demo account',
        };
      }

      const user = await UserModel.findById(userId);
      if (!user) {
        return {
          allowed: false,
          reason: 'User not found',
        };
      }

      // Check KYC verification
      if (!user.kycVerified) {
        return {
          allowed: false,
          reason: 'KYC verification required before withdrawal',
        };
      }

      // Check account suspension
      if (user.isSuspended) {
        return {
          allowed: false,
          reason: `Account suspended: ${user.suspensionReason || 'Contact support'}`,
        };
      }

      // Check wagering requirements
      const wageringStatus = await this.getWageringStatus(userId);
      if (!wageringStatus.isComplete && wageringStatus.required > 0) {
        return {
          allowed: false,
          reason: `Wagering requirement not met. ${wageringStatus.remaining.toFixed(2)} remaining`,
          wageringStatus,
        };
      }

      // Check winning balance
      if (user.winningBalance < amount) {
        return {
          allowed: false,
          reason: 'Insufficient winning balance. Only winning balance can be withdrawn.',
        };
      }

      // All checks passed
      return {
        allowed: true,
        wageringStatus,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get active bonuses for user
   */
  async getActiveBonuses(userId: string): Promise<any[]> {
    try {
      return await PromoUsageModel.find({
        userId,
        isWageringComplete: false,
      })
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get bonus history for user
   */
  async getBonusHistory(userId: string): Promise<any[]> {
    try {
      return await PromoUsageModel.find({ userId })
        .sort({ createdAt: -1 })
        .lean();
    } catch (error) {
      throw error;
    }
  }
}
