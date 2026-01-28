import { LedgerModel, WalletType, AccountType, ILedgerEntry } from './ledger.model';
import { TransactionType } from '../transaction/transaction.model';
import { UserModel } from '../user/user.model';

interface LedgerEntryInput {
  userId: string;
  walletType: WalletType;
  accountType: AccountType;
  transactionType: TransactionType;
  amount: number; // positive = credit, negative = debit
  referenceId?: string;
  metadata?: any;
  initiatedBy?: string;
}

interface BalanceHistory {
  date: Date;
  balance: number;
  entries: number;
}

/**
 * Ledger Service - Immutable Financial Record System
 * 
 * Core Principles:
 * 1. All entries are immutable
 * 2. Balances are calculated from ledger, not stored
 * 3. Every financial movement creates a ledger entry
 * 4. Supports full audit trail and reconciliation
 */
export class LedgerService {
  /**
   * Record a new ledger entry
   * This is the ONLY way to create ledger entries
   */
  async recordEntry(input: LedgerEntryInput): Promise<ILedgerEntry> {
    try {
      // Get current balance for this wallet
      const currentBalance = await this.getBalance(
        input.userId,
        input.walletType,
        input.accountType
      );

      // Calculate new balance
      const balanceAfter = currentBalance + input.amount;

      // Prevent negative balances (except for corrections)
      if (balanceAfter < 0 && input.transactionType !== TransactionType.ADMIN_ADJUSTMENT) {
        throw new Error(
          `Insufficient balance. Current: ${currentBalance}, Attempted: ${input.amount}`
        );
      }

      // Create immutable ledger entry
      const entry = await LedgerModel.create({
        userId: input.userId,
        walletType: input.walletType,
        accountType: input.accountType,
        transactionType: input.transactionType,
        amount: input.amount,
        balanceAfter,
        referenceId: input.referenceId,
        metadata: input.metadata,
        initiatedBy: input.initiatedBy || 'SYSTEM',
        isImmutable: true,
      });

      return entry;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get current balance for a wallet
   * Uses cached balanceAfter from latest entry for performance
   */
  async getBalance(
    userId: string,
    walletType: WalletType,
    accountType: AccountType
  ): Promise<number> {
    try {
      const latestEntry = await LedgerModel.findOne({
        userId,
        walletType,
        accountType,
      })
        .sort({ createdAt: -1 })
        .limit(1)
        .lean();

      return latestEntry?.balanceAfter || 0;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all wallet balances for a user
   */
  async getAllBalances(
    userId: string,
    accountType: AccountType
  ): Promise<{
    depositBalance: number;
    winningBalance: number;
    bonusBalance: number;
    superBonusBalance: number;
    totalBalance: number;
  }> {
    try {
      const [deposit, winning, bonus, superBonus] = await Promise.all([
        this.getBalance(userId, WalletType.DEPOSIT, accountType),
        this.getBalance(userId, WalletType.WINNING, accountType),
        this.getBalance(userId, WalletType.BONUS, accountType),
        this.getBalance(userId, WalletType.SUPER_BONUS, accountType),
      ]);

      return {
        depositBalance: deposit,
        winningBalance: winning,
        bonusBalance: bonus,
        superBonusBalance: superBonus,
        totalBalance: deposit + winning + bonus + superBonus,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Calculate balance from scratch (for reconciliation)
   * This is slower but guarantees accuracy
   */
  async calculateBalanceFromHistory(
    userId: string,
    walletType: WalletType,
    accountType: AccountType
  ): Promise<number> {
    try {
      const result = await LedgerModel.aggregate([
        {
          $match: {
            userId,
            walletType,
            accountType,
          },
        },
        {
          $group: {
            _id: null,
            totalBalance: { $sum: '$amount' },
          },
        },
      ]);

      return result[0]?.totalBalance || 0;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get balance history over time
   * Useful for charts and analytics
   */
  async getBalanceHistory(
    userId: string,
    walletType: WalletType,
    accountType: AccountType,
    startDate: Date,
    endDate: Date
  ): Promise<BalanceHistory[]> {
    try {
      const entries = await LedgerModel.find({
        userId,
        walletType,
        accountType,
        createdAt: { $gte: startDate, $lte: endDate },
      })
        .sort({ createdAt: 1 })
        .lean();

      // Group by day
      const historyMap = new Map<string, BalanceHistory>();

      for (const entry of entries) {
        const dateKey = entry.createdAt!.toISOString().split('T')[0];
        
        if (!historyMap.has(dateKey)) {
          historyMap.set(dateKey, {
            date: new Date(dateKey),
            balance: entry.balanceAfter,
            entries: 1,
          });
        } else {
          const existing = historyMap.get(dateKey)!;
          existing.balance = entry.balanceAfter;
          existing.entries++;
        }
      }

      return Array.from(historyMap.values()).sort(
        (a, b) => a.date.getTime() - b.date.getTime()
      );
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get ledger entries for a user
   */
  async getEntries(
    userId: string,
    options: {
      walletType?: WalletType;
      accountType?: AccountType;
      startDate?: Date;
      endDate?: Date;
      limit?: number;
      skip?: number;
    } = {}
  ): Promise<ILedgerEntry[]> {
    try {
      const query: any = { userId };

      if (options.walletType) query.walletType = options.walletType;
      if (options.accountType) query.accountType = options.accountType;
      if (options.startDate || options.endDate) {
        query.createdAt = {};
        if (options.startDate) query.createdAt.$gte = options.startDate;
        if (options.endDate) query.createdAt.$lte = options.endDate;
      }

      return await LedgerModel.find(query)
        .sort({ createdAt: -1 })
        .limit(options.limit || 100)
        .skip(options.skip || 0)
        .lean();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Reconcile: Compare ledger balance with User model balance
   * Returns discrepancies for admin review
   */
  async reconcile(userId: string, accountType: AccountType): Promise<{
    isMatch: boolean;
    discrepancies: Array<{
      walletType: WalletType;
      ledgerBalance: number;
      userBalance: number;
      difference: number;
    }>;
  }> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const ledgerBalances = await this.getAllBalances(userId, accountType);
      const isDemo = accountType === AccountType.DEMO;

      const discrepancies = [];

      // Check deposit wallet
      const userDeposit = isDemo ? user.demoDepositBalance : user.depositBalance;
      if (ledgerBalances.depositBalance !== userDeposit) {
        discrepancies.push({
          walletType: WalletType.DEPOSIT,
          ledgerBalance: ledgerBalances.depositBalance,
          userBalance: userDeposit,
          difference: ledgerBalances.depositBalance - userDeposit,
        });
      }

      // Check winning wallet
      const userWinning = isDemo ? user.demoWinningBalance : user.winningBalance;
      if (ledgerBalances.winningBalance !== userWinning) {
        discrepancies.push({
          walletType: WalletType.WINNING,
          ledgerBalance: ledgerBalances.winningBalance,
          userBalance: userWinning,
          difference: ledgerBalances.winningBalance - userWinning,
        });
      }

      // Check bonus wallet
      const userBonus = isDemo ? user.demoBonusBalance : user.bonusBalance;
      if (ledgerBalances.bonusBalance !== userBonus) {
        discrepancies.push({
          walletType: WalletType.BONUS,
          ledgerBalance: ledgerBalances.bonusBalance,
          userBalance: userBonus,
          difference: ledgerBalances.bonusBalance - userBonus,
        });
      }

      // Check super bonus wallet
      const userSuperBonus = isDemo ? user.demoSuperBonusBalance : user.superBonusBalance;
      if (ledgerBalances.superBonusBalance !== userSuperBonus) {
        discrepancies.push({
          walletType: WalletType.SUPER_BONUS,
          ledgerBalance: ledgerBalances.superBonusBalance,
          userBalance: userSuperBonus,
          difference: ledgerBalances.superBonusBalance - userSuperBonus,
        });
      }

      return {
        isMatch: discrepancies.length === 0,
        discrepancies,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Sync User model balances with ledger (one-way sync)
   * Use with caution - this overwrites User balances
   */
  async syncUserBalances(userId: string, accountType: AccountType): Promise<void> {
    try {
      const user = await UserModel.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const ledgerBalances = await this.getAllBalances(userId, accountType);
      const isDemo = accountType === AccountType.DEMO;

      if (isDemo) {
        user.demoDepositBalance = ledgerBalances.depositBalance;
        user.demoWinningBalance = ledgerBalances.winningBalance;
        user.demoBonusBalance = ledgerBalances.bonusBalance;
        user.demoSuperBonusBalance = ledgerBalances.superBonusBalance;
      } else {
        user.depositBalance = ledgerBalances.depositBalance;
        user.winningBalance = ledgerBalances.winningBalance;
        user.bonusBalance = ledgerBalances.bonusBalance;
        user.superBonusBalance = ledgerBalances.superBonusBalance;
      }

      await user.save();
    } catch (error) {
      throw error;
    }
  }
}
