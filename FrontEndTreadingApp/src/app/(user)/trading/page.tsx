'use client';

import React from 'react';
import TradingHeader from '@/components/trading/TradingHeader';
import TradingChart from '@/components/trading/TradingChart';
import TradingControls from '@/components/trading/TradingControls';

const TradingPage = () => {
  const handleTrade = (direction: 'UP' | 'DOWN', amount: number) => {
    console.log(`Trade: ${direction} with amount: ₹${amount}`);
    // TODO: Implement actual trade execution
  };

  return (
    <div
      style={{
        height: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#0f172a',
        overflow: 'hidden',
      }}
    >
      {/* Trading Header - 60px */}
      <TradingHeader />

      {/* Chart Area - Flexible height */}
      <div style={{ flex: 1, padding: '16px', overflow: 'hidden' }}>
        <TradingChart />
      </div>

      {/* Trading Controls - Auto height */}
      <TradingControls onTrade={handleTrade} />
    </div>
  );
};

export default TradingPage;
