'use client';

import React, { useState } from 'react';
import { Card, Tabs, Typography } from 'antd';
import { LineChartOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const TradingChart: React.FC = () => {
  const [activeTimeframe, setActiveTimeframe] = useState('1m');

  const timeframes = [
    { key: '30s', label: '30s' },
    { key: '1m', label: '1m' },
    { key: '5m', label: '5m' },
    { key: '15m', label: '15m' },
    { key: '30m', label: '30m' },
    { key: '1h', label: '1h' },
  ];

  return (
    <div
      style={{
        height: '100%',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        border: '1px solid #334155',
        borderRadius: '16px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Timeframe Selector */}
      <div
        style={{
          background: 'rgba(30, 41, 59, 0.6)',
          borderBottom: '1px solid #334155',
          padding: '12px 20px',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
        }}
      >
        {timeframes.map((tf) => (
          <div
            key={tf.key}
            onClick={() => setActiveTimeframe(tf.key)}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              background: activeTimeframe === tf.key ? '#10b981' : 'transparent',
              color: activeTimeframe === tf.key ? '#fff' : '#94a3b8',
              cursor: 'pointer',
              fontWeight: activeTimeframe === tf.key ? 600 : 400,
              fontSize: '13px',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              if (activeTimeframe !== tf.key) {
                e.currentTarget.style.background = 'rgba(148, 163, 184, 0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTimeframe !== tf.key) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            {tf.label}
          </div>
        ))}
      </div>

      {/* Chart Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.05) 0%, transparent 70%)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <LineChartOutlined
            style={{
              fontSize: '80px',
              color: '#334155',
              marginBottom: '24px',
              display: 'block',
            }}
          />
          <Title level={3} style={{ color: '#475569', margin: 0, marginBottom: '8px' }}>
            Live Trading Chart
          </Title>
          <Text style={{ color: '#64748b', fontSize: '15px' }}>
            TradingView widget integration ready
          </Text>
          <div
            style={{
              marginTop: '24px',
              padding: '12px 24px',
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid #3b82f640',
              borderRadius: '8px',
              display: 'inline-block',
            }}
          >
            <Text style={{ color: '#3b82f6', fontSize: '13px' }}>
              Chart will display real-time price data here
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingChart;
