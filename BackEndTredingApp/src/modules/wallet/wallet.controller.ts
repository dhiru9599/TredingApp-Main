import { Request, Response } from 'express';
import { WalletService } from './wallet.service';
import { ApiResponse } from '@src/base';
import { AccountType } from '../transaction/transaction.model';

export class WalletController {
  private walletService: WalletService;

  constructor() {
    this.walletService = new WalletService();
  }

  /**
   * Get all wallet balances
   */
  getBalances = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { accountType } = req.query;
      const type = (accountType as AccountType) || AccountType.DEMO;

      const balances = await this.walletService.getBalances(userId, type);

      ApiResponse.success(res, 'Balances retrieved successfully', balances);
    } catch (error: any) {
      console.error('Get balances error:', error);
      ApiResponse.error(res, 'Failed to retrieve balances', 500, error.message);
    }
  };

  /**
   * Deposit funds with optional promo code
   */
  deposit = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { amount, accountType, promoCode } = req.body;

      if (!amount || amount <= 0) {
        ApiResponse.error(res, 'Valid amount is required', 400);
        return;
      }

      const type = (accountType as AccountType) || AccountType.DEMO;

      const result = await this.walletService.deposit(userId, amount, type, promoCode);

      ApiResponse.success(res, 'Deposit successful', result);
    } catch (error: any) {
      console.error('Deposit error:', error);
      ApiResponse.error(res, error.message || 'Failed to deposit funds', 500, error.message);
    }
  };

  /**
   * Withdraw funds (only from winning wallet)
   */
  withdraw = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { amount, accountType } = req.body;

      if (!amount || amount <= 0) {
        ApiResponse.error(res, 'Valid amount is required', 400);
        return;
      }

      const type = (accountType as AccountType) || AccountType.REAL;

      const result = await this.walletService.withdraw(userId, amount, type);

      ApiResponse.success(res, 'Withdrawal successful', result);
    } catch (error: any) {
      console.error('Withdraw error:', error);
      ApiResponse.error(res, error.message || 'Failed to withdraw funds', 500, error.message);
    }
  };

  /**
   * Switch account type (DEMO/REAL)
   */
  switchAccountType = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { accountType } = req.body;

      if (!accountType || !Object.values(AccountType).includes(accountType)) {
        ApiResponse.error(res, 'Valid account type is required', 400);
        return;
      }

      await this.walletService.switchAccountType(userId, accountType);

      ApiResponse.success(res, 'Account type switched successfully', { accountType });
    } catch (error: any) {
      console.error('Switch account type error:', error);
      ApiResponse.error(res, 'Failed to switch account type', 500, error.message);
    }
  };

  /**
   * Credit super bonus (admin only)
   */
  creditSuperBonus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, amount, accountType } = req.body;

      if (!userId) {
        ApiResponse.error(res, 'User ID is required', 400);
        return;
      }

      if (!amount || amount <= 0) {
        ApiResponse.error(res, 'Valid amount is required', 400);
        return;
      }

      const type = (accountType as AccountType) || AccountType.DEMO;

      await this.walletService.creditSuperBonus(userId, amount, type);

      ApiResponse.success(res, 'Super bonus credited successfully');
    } catch (error: any) {
      console.error('Credit super bonus error:', error);
      ApiResponse.error(res, error.message || 'Failed to credit super bonus', 500, error.message);
    }
  };

  /**
   * Admin: Manually adjust balance
   */
  adminAdjustBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, amount, walletType, accountType, description } = req.body;

      if (!userId) {
        ApiResponse.error(res, 'User ID is required', 400);
        return;
      }

      if (!amount) {
        ApiResponse.error(res, 'Amount is required', 400);
        return;
      }

      if (!walletType || !['deposit', 'winning', 'bonus', 'superBonus'].includes(walletType)) {
        ApiResponse.error(res, 'Valid wallet type is required', 400);
        return;
      }

      if (!accountType || !Object.values(AccountType).includes(accountType)) {
        ApiResponse.error(res, 'Valid account type is required', 400);
        return;
      }

      if (!description) {
        ApiResponse.error(res, 'Description is required', 400);
        return;
      }

      const result = await this.walletService.adminAdjustBalance(
        userId,
        amount,
        walletType,
        accountType,
        description
      );

      ApiResponse.success(res, 'Balance adjusted successfully', result);
    } catch (error: any) {
      console.error('Admin adjust balance error:', error);
      ApiResponse.error(res, error.message || 'Failed to adjust balance', 500, error.message);
    }
  };
}
