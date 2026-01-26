'use client';

import React, { useState, useEffect } from 'react';
import { Space, Typography, Badge, Select, Statistic } from 'antd';
import { ClockCircleOutlined, SwapOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { useGetWalletBalances, useSwitchAccountType } from '@/service/WalletService';

const { Text } = Typography;

const TradingHeader: React.FC = () => {
  const router = useRouter();
  const [countdown, setCountdown] = useState(60);
  const [selectedAsset, setSelectedAsset] = useState('EUR/USD');
  
  const { data: walletData } = useGetWalletBalances();
  const switchAccountMutation = useSwitchAccountType();

  const currentAccountType = walletData?.data?.accountType || 'REAL';
  const depositWallet = walletData?.data?.wallets?.find(w => w.walletType === 'DEPOSIT');
  const totalBalance = depositWallet?.balance || 0;

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAccountSwitch = async () => {
    const newType = currentAccountType === 'REAL' ? 'DEMO' : 'REAL';
    try {
      await switchAccountMutation.mutateAsync({ accountType: newType });
    } catch (error) {
      // Error handled
    }
  };

  const assets = [
    { value: 'EUR/USD', label: '🇪🇺 EUR/USD' },
    { value: 'GBP/USD', label: '🇬🇧 GBP/USD' },
    { value: 'BTC/USD', label: '₿ BTC/USD' },
    { value: 'ETH/USD', label: 'Ξ ETH/USD' },
    { value: 'GOLD', label: '🥇 GOLD' },
  ];

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        borderBottom: '1px solid #334155',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
      }}
    >
      {/* Left: Asset Selector */}
      <Select
        value={selectedAsset}
        onChange={setSelectedAsset}
        options={assets}
        style={{ width: 180 }}
        size="large"
      />

      {/* Center: Timer & Balance */}
      <Space size="large" wrap>
        {/* Countdown Timer */}
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid #10b98140',
            borderRadius: '8px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <ClockCircleOutlined style={{ color: '#10b981', fontSize: '18px' }} />
          <Text style={{ color: '#10b981', fontSize: '20px', fontWeight: 'bold', fontFamily: 'monospace' }}>
            {countdown}s
          </Text>
        </div>

        {/* Balance */}
        <div
          onClick={() => router.push('/wallets')}
          style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid #3b82f640',
            borderRadius: '8px',
            padding: '8px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
          }}
        >
          <Text style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Balance</Text>
          <Text style={{ color: '#3b82f6', fontSize: '18px', fontWeight: 'bold', fontFamily: 'monospace' }}>
            ₹{totalBalance.toFixed(2)}
          </Text>
        </div>
      </Space>

      {/* Right: Account Type */}
      <Badge
        count={currentAccountType}
        onClick={handleAccountSwitch}
        style={{
          backgroundColor: currentAccountType === 'REAL' ? '#10b981' : '#3b82f6',
          fontSize: '13px',
          padding: '6px 16px',
          height: 'auto',
          cursor: 'pointer',
          fontWeight: 600,
        }}
      />
    </div>
  );
};

export default TradingHeader;
