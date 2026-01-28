import { 
  TrendingUp, 
  Wallet, 
  History, 
  Settings, 
  BarChart3,
  Gift,
  User,
  LogOut,
  TestTube
} from 'lucide-react';

// Trading Platform Navigation
export const tradingNavigationItems = [
  { icon: TrendingUp, label: 'Trading', href: '/trading', active: true },
  { icon: Wallet, label: 'Wallets', href: '/wallets' },
  { icon: TestTube, label: 'Wallet Test', href: '/wallet-test' },
  { icon: History, label: 'Trade History', href: '/history' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Gift, label: 'Promotions', href: '/promotions' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

// Admin Navigation
export const adminNavigationItems = [
  { icon: BarChart3, label: 'Dashboard', href: '/admin/dashboard', active: true },
  { icon: User, label: 'Users', href: '/admin/users' },
  { icon: TrendingUp, label: 'Trades', href: '/admin/trades' },
  { icon: Wallet, label: 'Wallets', href: '/admin/wallets' },
  { icon: Gift, label: 'Promo Codes', href: '/admin/promos' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

export { TrendingUp, Wallet, History, Settings, BarChart3, Gift, User, LogOut };