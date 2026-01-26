import { Request, Response } from 'express';
import { PromoCodeService } from './promo.service';
import { ApiResponse, BaseController, ServiceOptions } from '@src/base';
import { IPromoCode, PromoCodeStatus } from './promo.model';

export class PromoCodeController extends BaseController<IPromoCode> {
  private promoService: PromoCodeService;

  constructor() {
    const promoService = new PromoCodeService();
    super(promoService);
    this.promoService = promoService;
  }

  /**
   * Create promo code (Admin only)
   */
  createPromoCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const promoData = req.body;

      const promo = await this.promoService.createPromoCode(promoData);

      ApiResponse.success(res, 'Promo code created successfully', promo);
    } catch (error: any) {
      console.error('Create promo code error:', error);
      ApiResponse.error(res, error.message || 'Failed to create promo code', 500, error.message);
    }
  };

  /**
   * Get all promo codes (Admin only)
   */
  getAllPromoCodes = async (req: Request, res: Response): Promise<void> => {
    try {
      const options: ServiceOptions = this.buildServiceOptions(req);
      const result = await this.promoService.findAll(options);

      ApiResponse.success(res, 'Promo codes retrieved successfully', {
        promoCodes: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error('Get all promo codes error:', error);
      ApiResponse.error(res, 'Failed to retrieve promo codes', 500, error.message);
    }
  };

  /**
   * Get active promo codes (Public)
   */
  getActivePromoCodes = async (req: Request, res: Response): Promise<void> => {
    try {
      const options: ServiceOptions = this.buildServiceOptions(req);
      const result = await this.promoService.getActivePromoCodes(options);

      ApiResponse.success(res, 'Active promo codes retrieved successfully', {
        promoCodes: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error('Get active promo codes error:', error);
      ApiResponse.error(res, 'Failed to retrieve active promo codes', 500, error.message);
    }
  };

  /**
   * Validate promo code
   */
  validatePromoCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const { code, depositAmount } = req.body;

      if (!code) {
        ApiResponse.error(res, 'Promo code is required', 400);
        return;
      }

      if (!depositAmount || depositAmount <= 0) {
        ApiResponse.error(res, 'Valid deposit amount is required', 400);
        return;
      }

      const result = await this.promoService.validatePromoCode(code, userId, depositAmount);

      if (result.valid) {
        ApiResponse.success(res, 'Promo code is valid', {
          valid: true,
          bonusPercentage: result.promo?.bonusPercentage,
          wageringMultiplier: result.promo?.wageringMultiplier,
        });
      } else {
        ApiResponse.error(res, result.error || 'Invalid promo code', 400);
      }
    } catch (error: any) {
      console.error('Validate promo code error:', error);
      ApiResponse.error(res, 'Failed to validate promo code', 500, error.message);
    }
  };

  /**
   * Get user's promo usage history
   */
  getMyPromoUsage = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?._id;
      if (!userId) {
        ApiResponse.error(res, 'User not authenticated', 401);
        return;
      }

      const usages = await this.promoService.getUserPromoUsage(userId);

      ApiResponse.success(res, 'Promo usage history retrieved successfully', usages);
    } catch (error: any) {
      console.error('Get promo usage error:', error);
      ApiResponse.error(res, 'Failed to retrieve promo usage', 500, error.message);
    }
  };

  /**
   * Update promo code (Admin only)
   */
  updatePromoCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        ApiResponse.error(res, 'Promo code ID is required', 400);
        return;
      }

      const promo = await this.promoService.updateById(id, updateData);
      if (!promo) {
        ApiResponse.error(res, 'Promo code not found', 404);
        return;
      }

      ApiResponse.success(res, 'Promo code updated successfully', promo);
    } catch (error: any) {
      console.error('Update promo code error:', error);
      ApiResponse.error(res, 'Failed to update promo code', 500, error.message);
    }
  };

  /**
   * Update promo code status (Admin only)
   */
  updatePromoStatus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!id) {
        ApiResponse.error(res, 'Promo code ID is required', 400);
        return;
      }

      if (!status || !Object.values(PromoCodeStatus).includes(status)) {
        ApiResponse.error(res, 'Valid status is required', 400);
        return;
      }

      const promo = await this.promoService.updatePromoStatus(id, status);
      if (!promo) {
        ApiResponse.error(res, 'Promo code not found', 404);
        return;
      }

      ApiResponse.success(res, 'Promo code status updated successfully', promo);
    } catch (error: any) {
      console.error('Update promo status error:', error);
      ApiResponse.error(res, 'Failed to update promo status', 500, error.message);
    }
  };

  /**
   * Get promo code statistics (Admin only)
   */
  getPromoStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        ApiResponse.error(res, 'Promo code ID is required', 400);
        return;
      }

      const stats = await this.promoService.getPromoStats(id);

      ApiResponse.success(res, 'Promo code statistics retrieved successfully', stats);
    } catch (error: any) {
      console.error('Get promo stats error:', error);
      ApiResponse.error(res, 'Failed to retrieve promo statistics', 500, error.message);
    }
  };
}
