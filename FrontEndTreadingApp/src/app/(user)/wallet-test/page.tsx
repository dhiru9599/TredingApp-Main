'use client';

import React, { useState } from 'react';
import { useGetWalletBalances, useDeposit, useWithdraw } from '@/service/WalletService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Loader2, Wallet, TrendingUp, Gift, Zap, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

export default function WalletTestingPage() {
  const [depositAmount, setDepositAmount] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  // Fetch wallet balances
  const { data: balancesData, isLoading, refetch } = useGetWalletBalances();
  const depositMutation = useDeposit();
  const withdrawMutation = useWithdraw();

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast.error('Please enter a valid deposit amount');
      return;
    }

    try {
      await depositMutation.mutateAsync({
        amount: parseFloat(depositAmount),
        promoCode: promoCode || undefined,
      });
      setDepositAmount('');
      setPromoCode('');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Deposit failed');
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error('Please enter a valid withdrawal amount');
      return;
    }

    try {
      await withdrawMutation.mutateAsync({
        amount: parseFloat(withdrawAmount),
      });
      setWithdrawAmount('');
      refetch();
    } catch (error: any) {
      toast.error(error.message || 'Withdrawal failed');
    }
  };

  const wallets = balancesData?.data?.wallets || [];
  const accountType = balancesData?.data?.accountType || 'REAL';

  const getWalletIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <Wallet className="h-5 w-5" />;
      case 'WINNING':
        return <TrendingUp className="h-5 w-5" />;
      case 'BONUS':
        return <Gift className="h-5 w-5" />;
      case 'SUPER_BONUS':
        return <Zap className="h-5 w-5" />;
      default:
        return <Wallet className="h-5 w-5" />;
    }
  };

  const getWalletColor = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'WINNING':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'BONUS':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'SUPER_BONUS':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const totalBalance = wallets.reduce((sum: number, wallet: any) => sum + wallet.balance, 0);

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Wallet Testing Dashboard</h1>
        <p className="text-muted-foreground">
          Test deposit, withdrawal, and ledger integration
        </p>
      </div>

      {/* Account Type Badge */}
      <div className="mb-6">
        <Badge variant={accountType === 'REAL' ? 'default' : 'secondary'} className="text-sm px-4 py-2">
          {accountType} Account
        </Badge>
      </div>

      {/* Wallet Balances */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {wallets.map((wallet: any) => (
              <Card key={wallet.walletType} className={`border-2 ${getWalletColor(wallet.walletType)}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getWalletIcon(wallet.walletType)}
                      <CardTitle className="text-sm font-medium">
                        {wallet.walletType.replace('_', ' ')}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${wallet.balance.toFixed(2)}</div>
                  {wallet.wageringRequired !== undefined && wallet.wageringRequired > 0 && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      <div>Wagering: ${wallet.wageringCompleted?.toFixed(2) || 0} / ${wallet.wageringRequired.toFixed(2)}</div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                        <div
                          className="bg-primary h-1.5 rounded-full"
                          style={{
                            width: `${Math.min(
                              ((wallet.wageringCompleted || 0) / wallet.wageringRequired) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Total Balance Card */}
            <Card className="border-2 border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">${totalBalance.toFixed(2)}</div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Actions */}
      <Tabs defaultValue="deposit" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="deposit">
            <ArrowDownCircle className="h-4 w-4 mr-2" />
            Deposit
          </TabsTrigger>
          <TabsTrigger value="withdraw">
            <ArrowUpCircle className="h-4 w-4 mr-2" />
            Withdraw
          </TabsTrigger>
        </TabsList>

        <TabsContent value="deposit" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Make a Deposit</CardTitle>
              <CardDescription>
                Add funds to your account. Use a promo code to get bonus funds!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="depositAmount">Amount ($)</Label>
                <Input
                  id="depositAmount"
                  type="number"
                  placeholder="100.00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promoCode">Promo Code (Optional)</Label>
                <Input
                  id="promoCode"
                  type="text"
                  placeholder="WELCOME50"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
              </div>

              <Button
                onClick={handleDeposit}
                disabled={depositMutation.isPending}
                className="w-full"
                size="lg"
              >
                {depositMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowDownCircle className="mr-2 h-4 w-4" />
                    Deposit Funds
                  </>
                )}
              </Button>

              {/* Test Promo Codes */}
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2 text-sm">Test Promo Codes:</h4>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div>• <code className="bg-background px-1 py-0.5 rounded">WELCOME50</code> - 50% bonus up to $100</div>
                  <div>• <code className="bg-background px-1 py-0.5 rounded">FIRST100</code> - 100% first deposit bonus</div>
                  <div>• <code className="bg-background px-1 py-0.5 rounded">RELOAD25</code> - 25% reload bonus</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdraw" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Withdraw Funds</CardTitle>
              <CardDescription>
                Withdraw from your winning balance. KYC and wagering requirements must be met.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="withdrawAmount">Amount ($)</Label>
                <Input
                  id="withdrawAmount"
                  type="number"
                  placeholder="50.00"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm">
                <h4 className="font-semibold mb-1 text-amber-700 dark:text-amber-400">Withdrawal Requirements:</h4>
                <ul className="space-y-1 text-amber-600 dark:text-amber-300 text-xs">
                  <li>✓ KYC verification must be complete</li>
                  <li>✓ Wagering requirements must be met</li>
                  <li>✓ Only winning balance can be withdrawn</li>
                  <li>✓ Minimum withdrawal: $10</li>
                </ul>
              </div>

              <Button
                onClick={handleWithdraw}
                disabled={withdrawMutation.isPending}
                className="w-full"
                size="lg"
                variant="destructive"
              >
                {withdrawMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowUpCircle className="mr-2 h-4 w-4" />
                    Withdraw Funds
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Testing Instructions */}
      <Card className="mt-8 border-dashed">
        <CardHeader>
          <CardTitle className="text-lg">Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div>
            <strong className="text-foreground">1. Test Deposit Flow:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>• Enter amount and optional promo code</li>
              <li>• Check if bonus is applied correctly</li>
              <li>• Verify balances update in real-time</li>
            </ul>
          </div>
          <div>
            <strong className="text-foreground">2. Test Withdrawal Flow:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>• Try withdrawing without meeting requirements</li>
              <li>• Complete wagering and try again</li>
              <li>• Verify only winning balance is withdrawn</li>
            </ul>
          </div>
          <div>
            <strong className="text-foreground">3. Check Ledger:</strong>
            <ul className="ml-4 mt-1 space-y-1">
              <li>• All transactions should be recorded immutably</li>
              <li>• Balances should match ledger calculations</li>
              <li>• Check transaction history for audit trail</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
