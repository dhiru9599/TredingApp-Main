import { useMutation } from '@tanstack/react-query';
import { AxiosInstance } from 'axios';
import { callApi } from '@/lib/callApi';
import { useSelector } from 'react-redux';
import {
  selectAccessToken,
  selectRefreshToken,
} from '@/store/auth/AuthenticationSlice';

const PROMO_BASE_URL = '/promo';

// --------------------------------------
// TYPES
// --------------------------------------

export interface PromoCodeValidationResponse {
  valid: boolean;
  code?: string;
  bonusPercentage?: number;
  minDepositAmount?: number;
  maxDepositAmount?: number;
  wageringMultiplier?: number;
  expiresAt?: string;
  usageLimit?: number;
  usageCount?: number;
  message?: string;
}

export interface ValidatePromoCodePayload {
  code: string;
}

// --------------------------------------
// VALIDATE PROMO CODE
// --------------------------------------

export const validatePromoCode =
  (payload: ValidatePromoCodePayload) => (axios: AxiosInstance) =>
    axios.post(`${PROMO_BASE_URL}/validate`, payload);

export const useValidatePromoCode = () => {
  const accessToken = useSelector(selectAccessToken);
  const refreshToken = useSelector(selectRefreshToken);

  return useMutation({
    mutationFn: (payload: ValidatePromoCodePayload) =>
      callApi<PromoCodeValidationResponse>({
        requestFunction: validatePromoCode(payload),
        accessToken,
        refreshToken,
        showToastOnSuccess: false,
        showToastOnError: true,
      }),
  });
};
