import { Router } from 'express';
import { LedgerController } from './ledger.controller';
import { authenticate, authorize } from '@src/auth/middleware';

const router = Router();
const ledgerController = new LedgerController();

// User routes (authenticated)
router.get('/balance', authenticate, ledgerController.getBalance);
router.get('/balances', authenticate, ledgerController.getAllBalances);
router.get('/entries/:userId', authenticate, ledgerController.getEntries);
router.get('/history/:userId', authenticate, ledgerController.getBalanceHistory);

// Admin routes
router.get(
  '/reconcile/:userId',
  authenticate,
  authorize('ADMIN'),
  ledgerController.reconcile
);

router.post(
  '/sync/:userId',
  authenticate,
  authorize('ADMIN'),
  ledgerController.syncBalances
);

export default router;
