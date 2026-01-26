import { Router } from 'express';
import { WalletController } from './wallet.controller';
import { authenticate, authorize } from '../../auth/middleware';

const router = Router();
const walletController = new WalletController();

// User routes (authenticated)
router.get('/balances', authenticate, walletController.getBalances);
router.post('/deposit', authenticate, walletController.deposit);
router.post('/withdraw', authenticate, walletController.withdraw);
router.post('/switch-account', authenticate, walletController.switchAccountType);

// Admin routes
router.post(
  '/admin/credit-super-bonus',
  authenticate,
  authorize('ADMIN'),
  walletController.creditSuperBonus
);

router.post(
  '/admin/adjust-balance',
  authenticate,
  authorize('ADMIN'),
  walletController.adminAdjustBalance
);

export default router;
