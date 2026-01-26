import { BaseService, ServiceOptions, ServiceResponse } from '@src/base';
import { ITransaction, TransactionModel, TransactionType, TransactionStatus, AccountType } from './transaction.model';

export class TransactionService extends BaseService<ITransaction> {
  constructor() {
    super(TransactionModel);
  }

  /**
   * Create a new transaction
   */
  async createTransaction(transactionData: Partial<ITransaction>): Promise<ITransaction> {
    try {
      const transaction = await this.create(transactionData);
      return transaction;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get transactions by user ID
   */
  async getTransactionsByUser(
    userId: string,
    accountType?: AccountType,
    options: ServiceOptions = {}
  ): Promise<ServiceResponse<ITransaction>> {
    try {
      const customFilters: any = { userId };
      if (accountType) {
        customFilters.accountType = accountType;
      }

      const serviceOptions: ServiceOptions = {
        ...options,
        customFilters: {
          ...options.customFilters,
          ...customFilters,
        },
        sort: options.sort || { createdAt: -1 },
      };

      return await this.findAll(serviceOptions);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(transactionId: string): Promise<ITransaction | null> {
    try {
      return await this.findById(transactionId);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update transaction status
   */
  async updateTransactionStatus(
    transactionId: string,
    status: TransactionStatus
  ): Promise<ITransaction | null> {
    try {
      return await this.updateById(transactionId, { status });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get transaction statistics for a user
   */
  async getUserTransactionStats(userId: string, accountType?: AccountType): Promise<{
    totalDeposits: number;
    totalWithdrawals: number;
    totalWins: number;
    totalLosses: number;
    transactionCount: number;
  }> {
    try {
      const filter: any = { userId, status: TransactionStatus.COMPLETED };
      if (accountType) {
        filter.accountType = accountType;
      }

      const transactions = await TransactionModel.find(filter);

      const stats = transactions.reduce(
        (acc, transaction) => {
          switch (transaction.type) {
            case TransactionType.DEPOSIT:
              acc.totalDeposits += transaction.amount;
              break;
            case TransactionType.WITHDRAWAL:
              acc.totalWithdrawals += transaction.amount;
              break;
            case TransactionType.TRADE_WIN_DEPOSIT:
            case TransactionType.TRADE_WIN_WINNING:
            case TransactionType.TRADE_WIN_BONUS:
            case TransactionType.TRADE_WIN_SUPER_BONUS:
              acc.totalWins += transaction.amount;
              break;
            case TransactionType.TRADE_LOSS_DEPOSIT:
            case TransactionType.TRADE_LOSS_WINNING:
            case TransactionType.TRADE_LOSS_BONUS:
            case TransactionType.TRADE_LOSS_SUPER_BONUS:
              acc.totalLosses += transaction.amount;
              break;
          }
          acc.transactionCount++;
          return acc;
        },
        {
          totalDeposits: 0,
          totalWithdrawals: 0,
          totalWins: 0,
          totalLosses: 0,
          transactionCount: 0,
        }
      );

      return stats;
    } catch (error) {
      throw error;
    }
  }
}
