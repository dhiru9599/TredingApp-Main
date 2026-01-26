'use client';

import React from 'react';
import { Button, Space } from 'antd';
import {
  PlusOutlined,
  MinusOutlined,
  SwapOutlined,
} from '@ant-design/icons';

interface WalletActionsProps {
  onDeposit: () => void;
  onWithdraw: () => void;
  onTransfer: () => void;
}

const WalletActions: React.FC<WalletActionsProps> = ({
  onDeposit,
  onWithdraw,
  onTransfer,
}) => {
  return (
    <Space size="middle" wrap>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        size="large"
        onClick={onDeposit}
        style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          border: 'none',
          fontWeight: 600,
          height: '48px',
          padding: '0 32px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
        }}
      >
        Deposit Funds
      </Button>
      <Button
        icon={<MinusOutlined />}
        size="large"
        onClick={onWithdraw}
        style={{
          background: 'rgba(30, 41, 59, 0.8)',
          border: '1px solid #10b981',
          color: '#10b981',
          fontWeight: 600,
          height: '48px',
          padding: '0 32px',
          borderRadius: '12px',
        }}
      >
        Withdraw
      </Button>
      <Button
        icon={<SwapOutlined />}
        size="large"
        onClick={onTransfer}
        style={{
          background: 'rgba(30, 41, 59, 0.8)',
          border: '1px solid #3b82f6',
          color: '#3b82f6',
          fontWeight: 600,
          height: '48px',
          padding: '0 32px',
          borderRadius: '12px',
        }}
      >
        Transfer
      </Button>
    </Space>
  );
};

export default WalletActions;
