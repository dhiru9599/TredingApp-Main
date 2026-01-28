import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface LedgerBalance {
  walletType: string;
  balance: number;
}

export interface LedgerEntry {
  _id: string;
  userId: string;
  walletType: string;
  accountType: string;
  transactionType: string;
  amount: number;
  balanceAfter: number;
  metadata?: any;
  createdAt: string;
}

export interface WageringStatus {
  required: number;
  completed: number;
  remaining: number;
  percentage: number;
  isComplete: boolean;
}

class LedgerService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  }

  // Get balance for a specific wallet type
  async getBalance(walletType: string, accountType: string): Promise<number> {
    try {
      const response = await axios.get(`${API_URL}/ledger/balance`, {
        headers: this.getAuthHeader(),
        params: { walletType, accountType },
      });
      return response.data.data.balance;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch balance');
    }
  }

  // Get all balances
  async getAllBalances(accountType: string): Promise<LedgerBalance[]> {
    try {
      const response = await axios.get(`${API_URL}/ledger/balances`, {
        headers: this.getAuthHeader(),
        params: { accountType },
      });
      return response.data.data.balances;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch balances');
    }
  }

  // Get ledger entries
  async getEntries(userId: string, filters?: any): Promise<LedgerEntry[]> {
    try {
      const response = await axios.get(`${API_URL}/ledger/entries/${userId}`, {
        headers: this.getAuthHeader(),
        params: filters,
      });
      return response.data.data.entries;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch ledger entries');
    }
  }

  // Get balance history
  async getBalanceHistory(userId: string, walletType: string, accountType: string, days: number = 30) {
    try {
      const response = await axios.get(`${API_URL}/ledger/history/${userId}`, {
        headers: this.getAuthHeader(),
        params: { walletType, accountType, days },
      });
      return response.data.data.history;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch balance history');
    }
  }

  // Get wagering status
  async getWageringStatus(): Promise<WageringStatus> {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await axios.get(`${API_URL}/ledger/wagering-status`, {
        headers: this.getAuthHeader(),
        params: { userId: user._id },
      });
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch wagering status');
    }
  }
}

export default new LedgerService();
