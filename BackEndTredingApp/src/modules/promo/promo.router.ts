import { Router } from 'express';
import { PromoCodeController } from './promo.controller';
import { authenticate, authorize } from '../../auth/middleware';

const router = Router();
const promoController = new PromoCodeController();

// Public routes
router.get('/active', promoController.getActivePromoCodes);

// User routes (authenticated)
router.post('/validate', authenticate, promoController.validatePromoCode);
router.get('/my-usage', authenticate, promoController.getMyPromoUsage);

// Admin routes
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  promoController.createPromoCode
);

router.get(
  '/',
  authenticate,
  authorize('ADMIN'),
  promoController.getAllPromoCodes
);

router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  promoController.updatePromoCode
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  promoController.updatePromoStatus
);

router.get(
  '/:id/stats',
  authenticate,
  authorize('ADMIN'),
  promoController.getPromoStats
);

export default router;
