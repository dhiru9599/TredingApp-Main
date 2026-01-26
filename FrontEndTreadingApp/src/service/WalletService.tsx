import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosInstance } from 'axios';
import { callApi } from '@/lib/callApi';
import { QUERY_KEYS } from '.';
import { useSelector } from 'react-redux';
import {
  selectAccessToken,
  selectRefreshToken,
} from '@/store/auth/AuthenticationSlice';

const WALLET_BASE_URL = '/wallets';

// --------------------------------------
// TYPES
// --------------------------------------

export interface WalletBalance {
  walletType: 'DEPOSIT' | 'WINNING' | 'BONUS' | 'SUPER_BONUS';
  balance: number;
  wageringRequired?: number;
  wageringCompleted?: number;
}

export interface WalletBalancesResponse {
  accountType: 'REAL' | 'DEMO';
  wallets: WalletBalance[];
}

export interface DepositPayload {
  amount: number;
  promoCode?: string;
}

export interface WithdrawPayload {
  amount: number;
}

export interface SwitchAccountPayload {
  accountType: 'REAL' | 'DEMO';
}

// --------------------------------------
// GET WALLET BALANCES
// --------------------------------------

export const getWalletBalances = () => (axios: AxiosInstance) =>
  axios.get(`${WALLET_BASE_URL}/balances`);

export const useGetWalletBalances = () => {
  const accessToken = useSelector(selectAccessToken);
  const refreshToken = useSelector(selectRefreshToken);

  return useQuery({
    queryKey: [QUERY_KEYS.WALLET_BALANCES],
    queryFn: () =>
      callApi<WalletBalancesResponse>({
        requestFunction: getWalletBalances(),
        accessToken,
        refreshToken,
      }),
    enabled: !!accessToken,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

// --------------------------------------
// DEPOSIT
// --------------------------------------

export const depositFunds =
  (payload: DepositPayload) => (axios: AxiosInstance) =>
    axios.post(`${WALLET_BASE_URL}/deposit`, payload);

export const useDeposit = () => {
  const accessToken = useSelector(selectAccessToken);
  const refreshToken = useSelector(selectRefreshToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DepositPayload) =>
      callApi({
        requestFunction: depositFunds(payload),
        accessToken,
        refreshToken,
        showToastOnSuccess: true,
        showToastOnError: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WALLET_BALANCES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TRANSACTIONS] });
    },
  });
};

// --------------------------------------
// WITHDRAW
// --------------------------------------

export const withdrawFunds =
  (payload: WithdrawPayload) => (axios: AxiosInstance) =>
    axios.post(`${WALLET_BASE_URL}/withdraw`, payload);

export const useWithdraw = () => {
  const accessToken = useSelector(selectAccessToken);
  const refreshToken = useSelector(selectRefreshToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: WithdrawPayload) =>
      callApi({
        requestFunction: withdrawFunds(payload),
        accessToken,
        refreshToken,
        showToastOnSuccess: true,
        showToastOnError: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WALLET_BALANCES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TRANSACTIONS] });
    },
  });
};

// --------------------------------------
// SWITCH ACCOUNT TYPE
// --------------------------------------

export const switchAccountType =
  (payload: SwitchAccountPayload) => (axios: AxiosInstance) =>
    axios.post(`${WALLET_BASE_URL}/switch-account`, payload);

export const useSwitchAccountType = () => {
  const accessToken = useSelector(selectAccessToken);
  const refreshToken = useSelector(selectRefreshToken);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SwitchAccountPayload) =>
      callApi({
        requestFunction: switchAccountType(payload),
        accessToken,
        refreshToken,
        showToastOnSuccess: true,
        showToastOnError: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.WALLET_BALANCES] });
    },
  });
};
