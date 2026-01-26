import { Router } from 'express';
import { TransactionController } from './transaction.controller';
import { authenticate, authorize } from '../../auth/middleware';

const router = Router();
const transactionController = new TransactionController();

// User routes (authenticated)
router.get(
  '/my-transactions',
  authenticate,
  transactionController.getMyTransactions
);

router.get(
  '/my-stats',
  authenticate,
  transactionController.getMyTransactionStats
);

router.get(
  '/:id',
  authenticate,
  transactionController.getTransactionById
);

// Admin routes
router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  transactionController.getAllTransactions
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  transactionController.updateTransactionStatus
);

export default router;
