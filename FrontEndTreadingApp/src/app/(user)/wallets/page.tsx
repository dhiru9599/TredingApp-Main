'use client';

import React, { useState } from 'react';
import { Typography, Switch, Space, Badge } from 'antd';
import { SwapOutlined } from '@ant-design/icons';
import WalletCards from '@/components/wallet/WalletCards';
import WalletActions from '@/components/wallet/WalletActions';
import TransactionHistory from '@/components/wallet/TransactionHistory';
import DepositModal from '@/components/wallet/DepositModal';
import WithdrawModal from '@/components/wallet/WithdrawModal';
import { useSwitchAccountType, useGetWalletBalances } from '@/service/WalletService';

const { Title, Text } = Typography;

const WalletsPage = () => {
  const [depositModalVisible, setDepositModalVisible] = useState(false);
  const [withdrawModalVisible, setWithdrawModalVisible] = useState(false);
  const [transferModalVisible, setTransferModalVisible] = useState(false);

  const { data: walletData } = useGetWalletBalances();
  const switchAccountMutation = useSwitchAccountType();

  const currentAccountType = walletData?.data?.accountType || 'REAL';

  const handleAccountTypeSwitch = async (checked: boolean) => {
    const newAccountType = checked ? 'DEMO' : 'REAL';
    try {
      await switchAccountMutation.mutateAsync({ accountType: newAccountType });
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'linear-gradient(to bottom right, #0f172a, #1e293b, #0f172a)',
        padding: '32px 24px',
      }}
    >
      {/* Header */}
      <div
        style={{
          marginBottom: '32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0, color: '#f1f5f9', fontWeight: 700 }}>
            My Wallets
          </Title>
          <Text style={{ color: '#94a3b8', fontSize: '15px' }}>
            Manage your funds and view transaction history
          </Text>
        </div>

        <Space size="large" wrap>
          {/* Account Type Switch */}
          <div
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <Text style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>REAL</Text>
            <Switch
              checked={currentAccountType === 'DEMO'}
              onChange={handleAccountTypeSwitch}
              loading={switchAccountMutation.isPending}
              checkedChildren={<SwapOutlined />}
              unCheckedChildren={<SwapOutlined />}
            />
            <Text style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>DEMO</Text>
          </div>

          {/* Action Buttons */}
          <WalletActions
            onDeposit={() => setDepositModalVisible(true)}
            onWithdraw={() => setWithdrawModalVisible(true)}
            onTransfer={() => setTransferModalVisible(true)}
          />
        </Space>
      </div>

      {/* Wallet Cards */}
      <div style={{ marginBottom: '32px' }}>
        <WalletCards />
      </div>

      {/* Transaction History */}
      <TransactionHistory />

      {/* Modals */}
      <DepositModal
        visible={depositModalVisible}
        onClose={() => setDepositModalVisible(false)}
      />
      <WithdrawModal
        visible={withdrawModalVisible}
        onClose={() => setWithdrawModalVisible(false)}
      />
    </div>
  );
};

export default WalletsPage;
