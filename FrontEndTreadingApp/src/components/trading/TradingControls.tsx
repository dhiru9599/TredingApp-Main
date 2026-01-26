'use client';

import React, { useState } from 'react';
import { Button, Space, Typography } from 'antd';
import { RiseOutlined, FallOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface TradingControlsProps {
  onTrade?: (direction: 'UP' | 'DOWN', amount: number) => void;
}

const TradingControls: React.FC<TradingControlsProps> = ({ onTrade }) => {
  const [selectedAmount, setSelectedAmount] = useState(1000);

  const quickAmounts = [100, 500, 1000, 2000, 5000];
  const profitPercentage = 85;
  const potentialPayout = selectedAmount * (1 + profitPercentage / 100);

  const handleTrade = (direction: 'UP' | 'DOWN') => {
    if (onTrade) {
      onTrade(direction, selectedAmount);
    }
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        borderTop: '1px solid #334155',
        padding: '24px',
      }}
    >
      {/* Amount Selection */}
      <div style={{ marginBottom: '20px' }}>
        <Text style={{ color: '#94a3b8', fontSize: '13px', display: 'block', marginBottom: '12px', fontWeight: 500 }}>
          Select Trade Amount
        </Text>
        <Space size="middle" wrap>
          {quickAmounts.map((amount) => (
            <div
              key={amount}
              onClick={() => setSelectedAmount(amount)}
              style={{
                padding: '12px 24px',
                borderRadius: '10px',
                background: selectedAmount === amount 
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'rgba(30, 41, 59, 0.8)',
                border: selectedAmount === amount ? 'none' : '1px solid #334155',
                color: selectedAmount === amount ? '#fff' : '#94a3b8',
                cursor: 'pointer',
                fontWeight: selectedAmount === amount ? 700 : 500,
                fontSize: '15px',
                transition: 'all 0.2s',
                boxShadow: selectedAmount === amount ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (selectedAmount !== amount) {
                  e.currentTarget.style.background = 'rgba(148, 163, 184, 0.1)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedAmount !== amount) {
                  e.currentTarget.style.background = 'rgba(30, 41, 59, 0.8)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              ₹{amount}
            </div>
          ))}
        </Space>
      </div>

      {/* Trade Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <Button
          type="primary"
          size="large"
          icon={<RiseOutlined />}
          onClick={() => handleTrade('UP')}
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            border: 'none',
            height: '70px',
            fontSize: '20px',
            fontWeight: 'bold',
            borderRadius: '12px',
            boxShadow: '0 6px 20px rgba(16, 185, 129, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
          }}
        >
          <span>BUY UP</span>
          <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '12px', fontWeight: 400 }}>
            Profit: {profitPercentage}%
          </Text>
        </Button>

        <Button
          type="primary"
          danger
          size="large"
          icon={<FallOutlined />}
          onClick={() => handleTrade('DOWN')}
          style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            border: 'none',
            height: '70px',
            fontSize: '20px',
            fontWeight: 'bold',
            borderRadius: '12px',
            boxShadow: '0 6px 20px rgba(239, 68, 68, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
          }}
        >
          <span>BUY DOWN</span>
          <Text style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '12px', fontWeight: 400 }}>
            Profit: {profitPercentage}%
          </Text>
        </Button>
      </div>

      {/* Payout Info */}
      <div
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid #10b98130',
          borderRadius: '10px',
          padding: '16px',
          textAlign: 'center',
        }}
      >
        <Text style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>
          Potential Payout
        </Text>
        <Text style={{ color: '#10b981', fontSize: '28px', fontWeight: 'bold', fontFamily: 'monospace' }}>
          ₹{potentialPayout.toFixed(2)}
        </Text>
        <Text style={{ color: '#64748b', fontSize: '12px', marginLeft: '8px' }}>
          (Profit: ₹{(potentialPayout - selectedAmount).toFixed(2)})
        </Text>
      </div>
    </div>
  );
};

export default TradingControls;
