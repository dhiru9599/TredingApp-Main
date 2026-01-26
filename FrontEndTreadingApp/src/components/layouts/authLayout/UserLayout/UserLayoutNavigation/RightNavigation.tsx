'use client';

import React from 'react';
import { Card, Statistic, Typography } from 'antd';
import { TrophyOutlined, RiseOutlined, FallOutlined } from '@ant-design/icons';
import { useGetWalletBalances } from '@/service/WalletService';

const { Text } = Typography;

const RightNavigation = () => {
  const { data: walletData } = useGetWalletBalances();

  const depositWallet = walletData?.data?.wallets?.find(w => w.walletType === 'DEPOSIT');
  const winningWallet = walletData?.data?.wallets?.find(w => w.walletType === 'WINNING');

  return (
    <div className="py-4 px-4 flex flex-col gap-4">
      {/* Quick Stats */}
      <Card
        title={<span style={{ color: '#f1f5f9', fontSize: '14px' }}>Quick Stats</span>}
        style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
          border: '1px solid #334155',
        }}
        styles={{ body: { padding: '16px' } }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <Text style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
              Trading Balance
            </Text>
            <Statistic
              value={depositWallet?.balance || 0}
              precision={2}
              prefix="₹"
              styles={{ content: { color: '#3b82f6', fontSize: '20px', fontWeight: 'bold' } }}
            />
          </div>
          <div>
            <Text style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
              Winnings
            </Text>
            <Statistic
              value={winningWallet?.balance || 0}
              precision={2}
              prefix="₹"
              styles={{ content: { color: '#10b981', fontSize: '20px', fontWeight: 'bold' } }}
            />
          </div>
        </div>
      </Card>

      {/* Today's Performance */}
      <Card
        title={<span style={{ color: '#f1f5f9', fontSize: '14px' }}>Today's Performance</span>}
        style={{
          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
          border: '1px solid #334155',
        }}
        styles={{ body: { padding: '16px' } }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrophyOutlined style={{ color: '#f59e0b', fontSize: '16px' }} />
              <Text style={{ color: '#94a3b8', fontSize: '12px' }}>Win Rate</Text>
            </div>
            <Text style={{ color: '#10b981', fontSize: '16px', fontWeight: 'bold' }}>68.5%</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RiseOutlined style={{ color: '#10b981', fontSize: '16px' }} />
              <Text style={{ color: '#94a3b8', fontSize: '12px' }}>Wins</Text>
            </div>
            <Text style={{ color: '#f1f5f9', fontSize: '16px', fontWeight: 'bold' }}>12</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FallOutlined style={{ color: '#ef4444', fontSize: '16px' }} />
              <Text style={{ color: '#94a3b8', fontSize: '12px' }}>Losses</Text>
            </div>
            <Text style={{ color: '#f1f5f9', fontSize: '16px', fontWeight: 'bold' }}>5</Text>
          </div>
        </div>
      </Card>

      {/* Trading Tips */}
      <Card
        title={<span style={{ color: '#f1f5f9', fontSize: '14px' }}>Trading Tip</span>}
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)',
          border: '1px solid #10b98130',
        }}
        styles={{ body: { padding: '12px' } }}
      >
        <Text style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.6' }}>
          💡 Always analyze market trends before placing a trade. Use the analytics section to review historical data.
        </Text>
      </Card>
    </div>
  );
};

export default RightNavigation;
