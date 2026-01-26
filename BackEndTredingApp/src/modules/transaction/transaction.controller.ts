import { Request, Response } from 'express';
import { TransactionService } from './transaction.service';
import { ApiResponse, BaseController, ServiceOptions } from '@src/base';
import { ITransaction, TransactionStatus, AccountType } from './transaction.model';

export class TransactionController extends BaseController<ITransaction> {
  private transactionService: TransactionService;

  constructor() {
    const transactionService = new TransactionService();
    super(transactionService);
    this.transactionService = transactionService;
  }

  /**
   * Get transactions for the current user
   */
  getMyTransactions = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { accountType } = req.query;
      const options: ServiceOptions = this.buildServiceOptions(req);

      const result = await this.transactionService.getTransactionsByUser(
        userId,
        accountType as AccountType,
        options
      );

      ApiResponse.success(res, 'Transactions retrieved successfully', {
        transactions: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error('Get my transactions error:', error);
      ApiResponse.error(res, 'Failed to retrieve transactions', 500, error.message);
    }
  };

  /**
   * Get transaction by ID
   */
  getTransactionById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?._id;

      if (!id) {
        ApiResponse.error(res, 'Transaction ID is required', 400);
        return;
      }

      const transaction = await this.transactionService.getTransactionById(id);
      if (!transaction) {
        ApiResponse.error(res, 'Transaction not found', 404);
        return;
      }

      // Ensure user can only view their own transactions (unless admin)
      const userRole = (req as any).user?.role;
      if (transaction.userId !== userId && userRole !== 'ADMIN') {
        ApiResponse.error(res, 'Unauthorized', 403);
        return;
      }

      ApiResponse.success(res, 'Transaction retrieved successfully', transaction);
    } catch (error: any) {
      console.error('Get transaction by ID error:', error);
      ApiResponse.error(res, 'Failed to retrieve transaction', 500, error.message);
    }
  };

  /**
   * Get transaction statistics for current user
   */
  getMyTransactionStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { accountType } = req.query;

      const stats = await this.transactionService.getUserTransactionStats(
        userId,
        accountType as AccountType
      );

      ApiResponse.success(res, 'Transaction statistics retrieved successfully', stats);
    } catch (error: any) {
      console.error('Get transaction stats error:', error);
      ApiResponse.error(res, 'Failed to retrieve transaction statistics', 500, error.message);
    }
  };

  /**
   * Admin: Get all transactions
   */
  getAllTransactions = async (req: Request, res: Response): Promise<void> => {
    try {
      const options: ServiceOptions = this.buildServiceOptions(req);
      const result = await this.transactionService.findAll(options);

      ApiResponse.success(res, 'All transactions retrieved successfully', {
        transactions: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error('Get all transactions error:', error);
      ApiResponse.error(res, 'Failed to retrieve transactions', 500, error.message);
    }
  };

  /**
   * Admin: Update transaction status
   */
  updateTransactionStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!id) {
        ApiResponse.error(res, 'Transaction ID is required', 400);
        return;
      }

      if (!status || !Object.values(TransactionStatus).includes(status)) {
        ApiResponse.error(res, 'Valid status is required', 400);
        return;
      }

      const transaction = await this.transactionService.updateTransactionStatus(id, status);
      if (!transaction) {
        ApiResponse.error(res, 'Transaction not found', 404);
        return;
      }

      ApiResponse.success(res, 'Transaction status updated successfully', transaction);
    } catch (error: any) {
      console.error('Update transaction status error:', error);
      ApiResponse.error(res, 'Failed to update transaction status', 500, error.message);
    }
  };
}
