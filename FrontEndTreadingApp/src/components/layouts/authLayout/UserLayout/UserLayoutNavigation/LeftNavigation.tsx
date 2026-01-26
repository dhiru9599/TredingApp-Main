'use client';

import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  TrendingUp,
  Wallet,
  History,
  BarChart3,
  Gift,
  Settings,
  LogOut,
  User,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuth, selectCurrentUser } from '@/store/auth/AuthenticationSlice';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const navigationItems = [
  { icon: TrendingUp, label: 'Trading', href: '/trading', active: true },
  { icon: Wallet, label: 'Wallets', href: '/wallets' },
  { icon: History, label: 'Trade History', href: '/history' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
  { icon: Gift, label: 'Promotions', href: '/promotions' },
];

const settingsItems = [
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

const LeftNavigation = () => {
  const user = useSelector(selectCurrentUser);
  const router = useRouter();
  const dispatch = useDispatch();

  const getUserInitials = () => {
    if (!user || !user.name) return 'TR';
    const firstName = user.name.first || user.name;
    const lastName = user.name.last || '';
    if (typeof firstName === 'string' && typeof lastName === 'string') {
      return `${firstName[0]}${lastName[0] || ''}`.toUpperCase();
    }
    return 'TR';
  };

  const getUserName = () => {
    if (!user || !user.name) return 'Trader';
    if (typeof user.name === 'string') return user.name;
    return `${user.name.first || ''} ${user.name.last || ''}`.trim() || 'Trader';
  };

  const getUserRole = () => {
    if (!user) return 'Trader';
    return user.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : 'Trader';
  };

  const handleLogout = useCallback(() => {
    dispatch(clearAuth());
    localStorage.removeItem('auth-tokens');
    localStorage.removeItem('user-data');
    router.push('/login');
  }, [dispatch, router]);

  return (
    <div className="hidden lg:flex lg:w-72 h-full flex-col border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* Logo/Header */}
      <div className="px-6 py-5 border-b">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-2"
        >
          <TrendingUp className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">
            Binary Trading
          </h1>
        </motion.div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navigationItems.map((item, index) => (
          <motion.div
            key={item.href}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Button
              asChild
              variant={item.active ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start gap-3 h-11 hover:bg-accent/40 transition-colors',
                item.active && 'bg-accent font-medium'
              )}
            >
              <Link href={item.href}>
                <item.icon className="h-4 w-4 text-muted-foreground" />
                <span>{item.label}</span>
              </Link>
            </Button>
          </motion.div>
        ))}
      </nav>

      {/* Settings Section */}
      <div className="px-3 py-2 border-t">
        {settingsItems.map((item, index) => (
          <motion.div
            key={item.href}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: (navigationItems.length + index) * 0.05 }}
          >
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 h-11 text-muted-foreground hover:bg-muted"
            >
              <Link href={item.href}>
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            </Button>
          </motion.div>
        ))}
      </div>

      {/* User Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="p-4 border-t bg-background/90"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border bg-card">
              <AvatarFallback className="bg-primary/10 text-primary font-medium">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-foreground">
                {getUserName()}
              </p>
              <p className="text-xs text-muted-foreground">{getUserRole()}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default LeftNavigation;
