import { BaseService, ServiceOptions, ServiceResponse } from '@src/base';
import { IPromoCode, PromoCodeModel, PromoCodeStatus, PromoCodeType } from './promo.model';
import { PromoUsageModel } from './promo-usage.model';

export class PromoCodeService extends BaseService<IPromoCode> {
  constructor() {
    super(PromoCodeModel);
  }

  /**
   * Create a new promo code
   */
  async createPromoCode(promoData: Partial<IPromoCode>): Promise<IPromoCode> {
    try {
      // Ensure code is uppercase
      if (promoData.code) {
        promoData.code = promoData.code.toUpperCase();
      }

      const promo = await this.create(promoData);
      return promo;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get active promo codes
   */
  async getActivePromoCodes(
    options: ServiceOptions = {}
  ): Promise<ServiceResponse<IPromoCode>> {
    try {
      const now = new Date();
      const serviceOptions: ServiceOptions = {
        ...options,
        customFilters: {
          ...options.customFilters,
          status: PromoCodeStatus.ACTIVE,
          $or: [
            { validUntil: { $gte: now } },
            { validUntil: null },
          ],
        },
      };

      return await this.findAll(serviceOptions);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Validate promo code
   */
  async validatePromoCode(code: string, userId: string, depositAmount: number): Promise<{
    valid: boolean;
    promo?: IPromoCode;
    error?: string;
  }> {
    try {
      const promo = await PromoCodeModel.findOne({ 
        code: code.toUpperCase(),
        status: PromoCodeStatus.ACTIVE,
      });

      if (!promo) {
        return { valid: false, error: 'Invalid or inactive promo code' };
      }

      const now = new Date();
      if (promo.validFrom && now < promo.validFrom) {
        return { valid: false, error: 'Promo code not yet valid' };
      }

      if (promo.validUntil && now > promo.validUntil) {
        return { valid: false, error: 'Promo code has expired' };
      }

      if (depositAmount < promo.minDeposit) {
        return { valid: false, error: `Minimum deposit is ${promo.minDeposit}` };
      }

      if (promo.maxDeposit && depositAmount > promo.maxDeposit) {
        return { valid: false, error: `Maximum deposit is ${promo.maxDeposit}` };
      }

      // Check user usage
      const usageCount = await PromoUsageModel.countDocuments({
        userId,
        promoCodeId: promo._id.toString(),
      });

      if (usageCount >= promo.usageLimit) {
        return { valid: false, error: 'You have already used this promo code' };
      }

      // Check total usage
      if (promo.totalUsageLimit && promo.totalUsageCount >= promo.totalUsageLimit) {
        return { valid: false, error: 'Promo code usage limit reached' };
      }

      return { valid: true, promo };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user's promo usage history
   */
  async getUserPromoUsage(userId: string): Promise<any[]> {
    try {
      const usages = await PromoUsageModel.find({ userId })
        .sort({ createdAt: -1 })
        .lean();

      return usages;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update promo code status
   */
  async updatePromoStatus(
    promoId: string,
    status: PromoCodeStatus
  ): Promise<IPromoCode | null> {
    try {
      return await this.updateById(promoId, { status });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get promo code statistics
   */
  async getPromoStats(promoId: string): Promise<{
    totalUsage: number;
    totalBonusGiven: number;
    totalDepositAmount: number;
    completedWagering: number;
  }> {
    try {
      const usages = await PromoUsageModel.find({ promoCodeId: promoId });

      const stats = usages.reduce(
        (acc, usage) => {
          acc.totalUsage++;
          acc.totalBonusGiven += usage.bonusAmount;
          acc.totalDepositAmount += usage.depositAmount;
          if (usage.isWageringComplete) {
            acc.completedWagering++;
          }
          return acc;
        },
        {
          totalUsage: 0,
          totalBonusGiven: 0,
          totalDepositAmount: 0,
          completedWagering: 0,
        }
      );

      return stats;
    } catch (error) {
      throw error;
    }
  }
}
