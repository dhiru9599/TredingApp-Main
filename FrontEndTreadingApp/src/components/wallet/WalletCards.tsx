'use client';

import React from 'react';
import { Card, Row, Col, Typography, Progress, Tag, Statistic, Tooltip } from 'antd';
import {
  WalletOutlined,
  TrophyOutlined,
  GiftOutlined,
  StarOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useGetWalletBalances } from '@/service/WalletService';
import type { WalletBalance } from '@/service/WalletService';

const { Title, Text } = Typography;

interface WalletCardProps {
  wallet: WalletBalance;
  icon: React.ReactNode;
  color: string;
  title: string;
  description: string;
  features: string[];
}

const WalletCard: React.FC<WalletCardProps> = ({
  wallet,
  icon,
  color,
  title,
  description,
  features,
}) => {
  const wageringProgress =
    wallet.wageringRequired && wallet.wageringCompleted
      ? (wallet.wageringCompleted / wallet.wageringRequired) * 100
      : 0;

  return (
    <Card
      hoverable
      style={{
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}40`,
        borderRadius: '16px',
        height: '100%',
        transition: 'all 0.3s ease',
      }}
      styles={{ body: { padding: '24px' } }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              fontSize: '36px',
              color: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '12px',
              background: `${color}20`,
            }}
          >
            {icon}
          </div>
          <div>
            <Text style={{ color: '#64748b', fontSize: '13px', display: 'block' }}>
              {description}
            </Text>
            <Title level={4} style={{ margin: 0, color: '#f1f5f9', fontWeight: 600 }}>
              {title}
            </Title>
          </div>
        </div>
        <Tooltip title="Wallet Information">
          <InfoCircleOutlined style={{ color: '#64748b', fontSize: '16px' }} />
        </Tooltip>
      </div>

      {/* Balance */}
      <div style={{ marginBottom: '20px' }}>
        <Statistic
          value={wallet.balance}
          precision={2}
          prefix="₹"
          valueStyle={{
            color: color,
            fontSize: '32px',
            fontWeight: 'bold',
            fontFamily: 'monospace',
          }}
        />
      </div>

      {/* Wagering Progress (Bonus Wallet Only) */}
      {wallet.walletType === 'BONUS' && wallet.wageringRequired && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <Text style={{ color: '#94a3b8', fontSize: '12px', fontWeight: 500 }}>
              Wagering Progress
            </Text>
            <Text style={{ color: color, fontSize: '12px', fontWeight: 'bold' }}>
              {wageringProgress.toFixed(1)}%
            </Text>
          </div>
          <Progress
            percent={wageringProgress}
            strokeColor={{
              '0%': color,
              '100%': color,
            }}
            trailColor="#1e293b"
            showInfo={false}
            strokeWidth={8}
          />
          <Text style={{ color: '#64748b', fontSize: '11px', marginTop: '6px', display: 'block' }}>
            ₹{wallet.wageringCompleted?.toFixed(2)} / ₹{wallet.wageringRequired?.toFixed(2)} completed
          </Text>
        </div>
      )}

      {/* Features */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '16px' }}>
        {features.map((feature, index) => (
          <Tag
            key={index}
            color={color}
            style={{
              borderRadius: '6px',
              padding: '4px 10px',
              fontSize: '11px',
              border: 'none',
              background: `${color}25`,
              color: color,
            }}
          >
            {feature}
          </Tag>
        ))}
      </div>
    </Card>
  );
};

const WalletCards: React.FC = () => {
  const { data, isLoading, error } = useGetWalletBalances();

  const walletConfig = {
    DEPOSIT: {
      icon: <WalletOutlined />,
      color: '#3b82f6',
      title: 'Deposit Wallet',
      description: 'Main Trading Fund',
      features: ['100% Tradeable', 'Non-Withdrawable', 'Primary Balance'],
    },
    WINNING: {
      icon: <TrophyOutlined />,
      color: '#10b981',
      title: 'Winning Wallet',
      description: 'Your Earnings',
      features: ['100% Withdrawable', 'Tradeable', 'Profit Storage'],
    },
    BONUS: {
      icon: <GiftOutlined />,
      color: '#8b5cf6',
      title: 'Bonus Wallet',
      description: 'Promotional Fund',
      features: ['Wagering Required', 'Tradeable', 'Converts to Deposit'],
    },
    SUPER_BONUS: {
      icon: <StarOutlined />,
      color: '#f59e0b',
      title: 'Super Bonus',
      description: 'Auto-Contribution',
      features: ['5% Per Trade', 'Auto-Managed', 'Special Fund'],
    },
  };

  if (isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Text style={{ color: '#94a3b8', fontSize: '16px' }}>Loading wallets...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Text style={{ color: '#ef4444', fontSize: '16px' }}>Failed to load wallets</Text>
      </div>
    );
  }

  const wallets = data?.data?.wallets || [];

  return (
    <Row gutter={[24, 24]}>
      {wallets.map((wallet) => {
        const config = walletConfig[wallet.walletType];
        return (
          <Col xs={24} sm={24} md={12} lg={12} xl={6} key={wallet.walletType}>
            <WalletCard
              wallet={wallet}
              icon={config.icon}
              color={config.color}
              title={config.title}
              description={config.description}
              features={config.features}
            />
          </Col>
        );
      })}
    </Row>
  );
};

export default WalletCards;
