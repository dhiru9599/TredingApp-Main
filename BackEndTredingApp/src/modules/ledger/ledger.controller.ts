import { Request, Response } from 'express';
import { LedgerService } from './ledger.service';
import { AccountType } from '../transaction/transaction.model';

export class LedgerController {
  private ledgerService: LedgerService;

  constructor() {
    this.ledgerService = new LedgerService();
  }

  /**
   * Get balance for a specific wallet
   */
  getBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, walletType, accountType } = req.query;

      if (!userId || !walletType || !accountType) {
        res.status(400).json({
          success: false,
          message: 'userId, walletType, and accountType are required',
        });
        return;
      }

      const balance = await this.ledgerService.getBalance(
        userId as string,
        walletType as any,
        accountType as AccountType
      );

      res.status(200).json({
        success: true,
        message: 'Balance retrieved successfully',
        data: { balance },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get balance',
      });
    }
  };

  /**
   * Get all balances for a user
   */
  getAllBalances = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId, accountType } = req.query;

      if (!userId || !accountType) {
        res.status(400).json({
          success: false,
          message: 'userId and accountType are required',
        });
        return;
      }

      const balances = await this.ledgerService.getAllBalances(
        userId as string,
        accountType as AccountType
      );

      res.status(200).json({
        success: true,
        message: 'Balances retrieved successfully',
        data: balances,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get balances',
      });
    }
  };

  /**
   * Get ledger entries for a user
   */
  getEntries = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const { walletType, accountType, limit, skip } = req.query;

      const entries = await this.ledgerService.getEntries(userId, {
        walletType: walletType as any,
        accountType: accountType as AccountType,
        limit: limit ? parseInt(limit as string) : undefined,
        skip: skip ? parseInt(skip as string) : undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Ledger entries retrieved successfully',
        data: entries,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get ledger entries',
      });
    }
  };

  /**
   * Reconcile user balances (Admin only)
   */
  reconcile = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const { accountType } = req.query;

      if (!accountType) {
        res.status(400).json({
          success: false,
          message: 'accountType is required',
        });
        return;
      }

      const result = await this.ledgerService.reconcile(
        userId,
        accountType as AccountType
      );

      res.status(200).json({
        success: true,
        message: result.isMatch
          ? 'Balances are reconciled'
          : 'Discrepancies found',
        data: result,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to reconcile balances',
      });
    }
  };

  /**
   * Sync user balances with ledger (Admin only)
   * WARNING: This overwrites User model balances
   */
  syncBalances = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const { accountType } = req.body;

      if (!accountType) {
        res.status(400).json({
          success: false,
          message: 'accountType is required',
        });
        return;
      }

      await this.ledgerService.syncUserBalances(userId, accountType);

      res.status(200).json({
        success: true,
        message: 'User balances synced with ledger successfully',
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to sync balances',
      });
    }
  };

  /**
   * Get balance history (for charts)
   */
  getBalanceHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const { walletType, accountType, startDate, endDate } = req.query;

      if (!walletType || !accountType || !startDate || !endDate) {
        res.status(400).json({
          success: false,
          message: 'walletType, accountType, startDate, and endDate are required',
        });
        return;
      }

      const history = await this.ledgerService.getBalanceHistory(
        userId,
        walletType as any,
        accountType as AccountType,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.status(200).json({
        success: true,
        message: 'Balance history retrieved successfully',
        data: history,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to get balance history',
      });
    }
  };
}
