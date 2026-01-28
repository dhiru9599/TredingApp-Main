import { UserModel } from '../user/user.model';
import { TransactionService } from '../transaction/transaction.service';
import { TransactionType, TransactionStatus, AccountType } from '../transaction/transaction.model';
import { PromoCodeModel } from '../promo/promo.model';
import { PromoUsageModel } from '../promo/promo-usage.model';
import { LedgerService } from '../ledger/ledger.service';
import { WalletType } from '../ledger/ledger.model';
import { BonusEngine } from '../bonus/bonus-engine.service';

interface WalletBalances {
  depositBalance: number;
  winningBalance: number;
  bonusBalance: number;
  superBonusBalance: number;
  totalBalance: number;
}

interface TradeAllocation {
  depositAmount: number;
  winningAmount: number;
  bonusAmount: number;
  superBonusAmount: number;
  totalAmount: number;
}

export class WalletService {
  private transactionService: TransactionService;
  private ledgerService: LedgerService;
  private bonusEngine: BonusEngine;

  constructor() {
    this.transactionService = new TransactionService();
    this.ledgerService = new LedgerService();
    this.bonusEngine = new BonusEngine();
  }

  /**
   * Get all wallet balances for user
   */
  async getBalances(userId: string, accountType: AccountType): Promise<WalletBalances> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isDemo = accountType === AccountType.DEMO;
      const depositBalance = isDemo ? user.demoDepositBalance : user.depositBalance;
      const winningBalance = isDemo ? user.demoWinningBalance : user.winningBalance;
      const bonusBalance = isDemo ? user.demoBonusBalance : user.bonusBalance;
      const superBonusBalance = isDemo ? user.demoSuperBonusBalance : user.superBonusBalance;

      return {
        depositBalance,
        winningBalance,
        bonusBalance,
        superBonusBalance,
        totalBalance: depositBalance + winningBalance + bonusBalance + superBonusBalance,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Deposit funds with optional promo code
   * Deposit goes to depositBalance, bonus goes to bonusBalance
   */
  async deposit(
    userId: string,
    amount: number,
    accountType: AccountType,
    promoCode?: string
  ): Promise<{ 
    depositAmount: number;
    bonusAmount: number;
    wageringRequired: number;
    balances: WalletBalances;
  }> {
    try {
      if (amount <= 0) {
        throw new Error('Deposit amount must be positive');
      }

      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      let bonusAmount = 0;
      let wageringRequired = 0;
      let promoCodeId: string | undefined;

      // Process promo code via Bonus Engine
      if (promoCode && accountType === AccountType.REAL) {
        const bonusCalc = await this.bonusEngine.applyDepositBonus(userId, amount, promoCode);
        if (bonusCalc) {
          bonusAmount = bonusCalc.bonusAmount;
          wageringRequired = bonusCalc.wageringRequired;
          promoCodeId = bonusCalc.promoCodeId;
        }
      }

      const isDemo = accountType === AccountType.DEMO;

      // Update deposit balance
      if (isDemo) {
        user.demoDepositBalance += amount;
        if (bonusAmount > 0) {
          user.demoBonusBalance += bonusAmount;
        }
      } else {
        user.depositBalance += amount;
        if (bonusAmount > 0) {
          user.bonusBalance += bonusAmount;
        }
        user.totalDeposited += amount;
      }

      // Update wagering requirements
      if (wageringRequired > 0) {
        user.wageringRequired += wageringRequired;
        user.pendingBonusConversion += bonusAmount;
      }

      await user.save();

      // Record in Ledger (immutable audit trail)
      await this.ledgerService.recordEntry({
        userId,
        walletType: WalletType.DEPOSIT,
        accountType,
        transactionType: TransactionType.DEPOSIT,
        amount, // positive = credit
        metadata: {
          description: 'Deposit to account',
          promoCode: promoCode || undefined,
        },
        initiatedBy: userId,
      });

      // Create deposit transaction
      await this.transactionService.createTransaction({
        userId,
        type: TransactionType.DEPOSIT,
        amount,
        accountType,
        status: TransactionStatus.COMPLETED,
        description: 'Deposit to account',
        walletType: 'deposit',
        balanceBefore: isDemo ? user.demoDepositBalance - amount : user.depositBalance - amount,
        balanceAfter: isDemo ? user.demoDepositBalance : user.depositBalance,
      });

      // Create bonus transaction if applicable
      if (bonusAmount > 0) {
        // Record bonus in Ledger
        await this.ledgerService.recordEntry({
          userId,
          walletType: WalletType.BONUS,
          accountType,
          transactionType: TransactionType.BONUS_CREDITED,
          amount: bonusAmount,
          metadata: {
            description: `Bonus from promo code ${promoCode}`,
            promoCode,
            wageringRequired,
          },
          initiatedBy: 'SYSTEM',
        });

        await this.transactionService.createTransaction({
          userId,
          type: TransactionType.BONUS_CREDITED,
          amount: bonusAmount,
          accountType,
          status: TransactionStatus.COMPLETED,
          description: `Bonus from promo code ${promoCode}`,
          walletType: 'bonus',
          promoCodeId,
          balanceBefore: isDemo ? user.demoBonusBalance - bonusAmount : user.bonusBalance - bonusAmount,
          balanceAfter: isDemo ? user.demoBonusBalance : user.bonusBalance,
        });
      }

      const balances = await this.getBalances(userId, accountType);

      return {
        depositAmount: amount,
        bonusAmount,
        wageringRequired,
        balances,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Withdraw funds - ONLY from winning wallet
   */
  async withdraw(
    userId: string,
    amount: number,
    accountType: AccountType
  ): Promise<{ balance: number; transaction: any }> {
    try {
      if (amount <= 0) {
        throw new Error('Withdrawal amount must be positive');
      }

      if (accountType === AccountType.DEMO) {
        throw new Error('Cannot withdraw from demo account');
      }

      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Enhanced withdrawal validation via Bonus Engine
      const eligibility = await this.bonusEngine.canWithdraw(userId, amount, accountType);
      if (!eligibility.allowed) {
        throw new Error(eligibility.reason || 'Withdrawal not allowed');
      }

      // Check winning balance
      if (user.winningBalance < amount) {
        throw new Error('Insufficient winning balance for withdrawal');
      }

      // Process withdrawal
      const balanceBefore = user.winningBalance;
      user.winningBalance -= amount;
      user.totalWithdrawn += amount;
      await user.save();

      // Record in Ledger (debit)
      await this.ledgerService.recordEntry({
        userId,
        walletType: WalletType.WINNING,
        accountType,
        transactionType: TransactionType.WITHDRAWAL,
        amount: -amount, // negative for debit
        metadata: {
          description: 'Withdrawal from winning wallet',
        },
        initiatedBy: userId,
      });

      // Create transaction record
      const transaction = await this.transactionService.createTransaction({
        userId,
        type: TransactionType.WITHDRAWAL,
        amount,
        accountType,
        status: TransactionStatus.COMPLETED,
        description: 'Withdrawal from winning wallet',
        walletType: 'winning',
        balanceBefore,
        balanceAfter: user.winningBalance,
      });

      return { balance: user.winningBalance, transaction };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Allocate trade amount across wallets
   * Priority: Winning > Deposit > Bonus
   * Super Bonus: Always 5% of total trade
   */
  async allocateTradeAmount(
    userId: string,
    tradeAmount: number,
    accountType: AccountType
  ): Promise<TradeAllocation> {
    try {
      const balances = await this.getBalances(userId, accountType);

      // Calculate super bonus (5% of trade amount)
      const superBonusAmount = tradeAmount * 0.05;
      const remainingAmount = tradeAmount - superBonusAmount;

      if (balances.superBonusBalance < superBonusAmount) {
        throw new Error('Insufficient super bonus balance');
      }

      let depositAmount = 0;
      let winningAmount = 0;
      let bonusAmount = 0;
      let remaining = remainingAmount;

      // Priority 1: Use winning balance first
      if (remaining > 0 && balances.winningBalance > 0) {
        winningAmount = Math.min(remaining, balances.winningBalance);
        remaining -= winningAmount;
      }

      // Priority 2: Use deposit balance
      if (remaining > 0 && balances.depositBalance > 0) {
        depositAmount = Math.min(remaining, balances.depositBalance);
        remaining -= depositAmount;
      }

      // Priority 3: Use bonus balance
      if (remaining > 0 && balances.bonusBalance > 0) {
        bonusAmount = Math.min(remaining, balances.bonusBalance);
        remaining -= bonusAmount;
      }

      if (remaining > 0) {
        throw new Error('Insufficient balance for trade');
      }

      return {
        depositAmount,
        winningAmount,
        bonusAmount,
        superBonusAmount,
        totalAmount: tradeAmount,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Deduct balance when opening trade
   */
  async deductTradeAmount(
    userId: string,
    allocation: TradeAllocation,
    accountType: AccountType
  ): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isDemo = accountType === AccountType.DEMO;

      // Deduct from each wallet
      if (isDemo) {
        user.demoWinningBalance -= allocation.winningAmount;
        user.demoDepositBalance -= allocation.depositAmount;
        user.demoBonusBalance -= allocation.bonusAmount;
        user.demoSuperBonusBalance -= allocation.superBonusAmount;
      } else {
        user.winningBalance -= allocation.winningAmount;
        user.depositBalance -= allocation.depositAmount;
        user.bonusBalance -= allocation.bonusAmount;
        user.superBonusBalance -= allocation.superBonusAmount;
      }

      await user.save();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update balance after trade closes
   * Winning amount goes to winning wallet
   * Update wagering progress if bonus was used
   */
  async updateBalanceAfterTrade(
    userId: string,
    allocation: TradeAllocation,
    isWin: boolean,
    payout: number,
    accountType: AccountType,
    tradeId: string
  ): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isDemo = accountType === AccountType.DEMO;

      if (isWin) {
        // Add payout to winning wallet
        if (isDemo) {
          user.demoWinningBalance += payout;
        } else {
          user.winningBalance += payout;
        }
        user.totalProfit += payout;

        // Create win transactions for each wallet used
        if (allocation.depositAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_WIN_DEPOSIT,
            amount: (payout * allocation.depositAmount) / allocation.totalAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'deposit',
            referenceId: tradeId,
          });
        }

        if (allocation.winningAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_WIN_WINNING,
            amount: (payout * allocation.winningAmount) / allocation.totalAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'winning',
            referenceId: tradeId,
          });
        }

        if (allocation.bonusAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_WIN_BONUS,
            amount: (payout * allocation.bonusAmount) / allocation.totalAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'bonus',
            referenceId: tradeId,
          });
        }

        if (allocation.superBonusAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_WIN_SUPER_BONUS,
            amount: (payout * allocation.superBonusAmount) / allocation.totalAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'superBonus',
            referenceId: tradeId,
          });
        }
      } else {
        // Loss - balances already deducted when trade opened
        user.totalLoss += allocation.totalAmount;

        // Create loss transactions
        if (allocation.depositAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_LOSS_DEPOSIT,
            amount: allocation.depositAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'deposit',
            referenceId: tradeId,
          });
        }

        if (allocation.winningAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_LOSS_WINNING,
            amount: allocation.winningAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'winning',
            referenceId: tradeId,
          });
        }

        if (allocation.bonusAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_LOSS_BONUS,
            amount: allocation.bonusAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'bonus',
            referenceId: tradeId,
          });
        }

        if (allocation.superBonusAmount > 0) {
          await this.transactionService.createTransaction({
            userId,
            type: TransactionType.TRADE_LOSS_SUPER_BONUS,
            amount: allocation.superBonusAmount,
            accountType,
            status: TransactionStatus.COMPLETED,
            walletType: 'superBonus',
            referenceId: tradeId,
          });
        }
      }

      // Update wagering progress if bonus was used
      if (allocation.bonusAmount > 0 && !isDemo) {
        await this.updateWageringProgress(userId, allocation.bonusAmount);
      }

      // Update trading stats
      user.totalTrades += 1;
      const totalWagered = user.totalProfit + user.totalLoss;
      user.winRate = totalWagered > 0 ? (user.totalProfit / totalWagered) * 100 : 0;

      await user.save();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update wagering progress and convert bonus to deposit when complete
   */
  private async updateWageringProgress(userId: string, tradeAmount: number): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) return;

      user.wageringCompleted += tradeAmount;

      // Check if wagering is complete
      if (user.wageringCompleted >= user.wageringRequired && user.wageringRequired > 0) {
        // Convert pending bonus to deposit
        const bonusToConvert = user.pendingBonusConversion;
        user.depositBalance += bonusToConvert;
        user.bonusBalance -= bonusToConvert;
        user.pendingBonusConversion = 0;
        user.wageringRequired = 0;
        user.wageringCompleted = 0;

        await user.save();

        // Create transaction for bonus conversion
        await this.transactionService.createTransaction({
          userId,
          type: TransactionType.BONUS_TO_DEPOSIT,
          amount: bonusToConvert,
          accountType: AccountType.REAL,
          status: TransactionStatus.COMPLETED,
          description: 'Bonus converted to deposit after wagering completion',
          walletType: 'bonus',
        });

        // Update promo usage records
        await PromoUsageModel.updateMany(
          { userId, isWageringComplete: false },
          { isWageringComplete: true, completedAt: new Date() }
        );
      } else {
        await user.save();

        // Create wagering progress transaction
        await this.transactionService.createTransaction({
          userId,
          type: TransactionType.WAGERING_PROGRESS,
          amount: tradeAmount,
          accountType: AccountType.REAL,
          status: TransactionStatus.COMPLETED,
          description: `Wagering progress: ${user.wageringCompleted}/${user.wageringRequired}`,
          wageringContribution: tradeAmount,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Credit super bonus (admin or system)
   */
  async creditSuperBonus(
    userId: string,
    amount: number,
    accountType: AccountType
  ): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isDemo = accountType === AccountType.DEMO;

      if (isDemo) {
        user.demoSuperBonusBalance += amount;
      } else {
        user.superBonusBalance += amount;
      }

      await user.save();

      await this.transactionService.createTransaction({
        userId,
        type: TransactionType.SUPER_BONUS_CREDITED,
        amount,
        accountType,
        status: TransactionStatus.COMPLETED,
        description: 'Super bonus credited',
        walletType: 'superBonus',
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Switch account type
   */
  async switchAccountType(userId: string, accountType: AccountType): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      user.accountType = accountType;
      await user.save();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Admin: Manually adjust balance
   */
  async adminAdjustBalance(
    userId: string,
    amount: number,
    walletType: 'deposit' | 'winning' | 'bonus' | 'superBonus',
    accountType: AccountType,
    description: string
  ): Promise<any> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const isDemo = accountType === AccountType.DEMO;
      let balanceBefore = 0;

      // Update the appropriate wallet
      if (walletType === 'deposit') {
        balanceBefore = isDemo ? user.demoDepositBalance : user.depositBalance;
        if (isDemo) {
          user.demoDepositBalance += amount;
        } else {
          user.depositBalance += amount;
        }
      } else if (walletType === 'winning') {
        balanceBefore = isDemo ? user.demoWinningBalance : user.winningBalance;
        if (isDemo) {
          user.demoWinningBalance += amount;
        } else {
          user.winningBalance += amount;
        }
      } else if (walletType === 'bonus') {
        balanceBefore = isDemo ? user.demoBonusBalance : user.bonusBalance;
        if (isDemo) {
          user.demoBonusBalance += amount;
        } else {
          user.bonusBalance += amount;
        }
      } else if (walletType === 'superBonus') {
        balanceBefore = isDemo ? user.demoSuperBonusBalance : user.superBonusBalance;
        if (isDemo) {
          user.demoSuperBonusBalance += amount;
        } else {
          user.superBonusBalance += amount;
        }
      }

      await user.save();

      const transaction = await this.transactionService.createTransaction({
        userId,
        type: TransactionType.ADMIN_ADJUSTMENT,
        amount,
        accountType,
        status: TransactionStatus.COMPLETED,
        description,
        walletType,
        balanceBefore,
        balanceAfter: balanceBefore + amount,
      });

      const balances = await this.getBalances(userId, accountType);

      return { balances, transaction };
    } catch (error) {
      throw error;
    }
  }
}
