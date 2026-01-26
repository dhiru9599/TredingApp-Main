'use client';

import React, { useState } from 'react';
import { Table, Card, Typography, Tag, Space, DatePicker, Select, Button } from 'antd';
import {
  DownloadOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface Transaction {
  key: string;
  date: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'TRADE_WIN' | 'TRADE_LOSS' | 'BONUS' | 'TRANSFER';
  amount: number;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  balance: number;
  description: string;
}

// Mock data - Replace with actual API call
const mockTransactions: Transaction[] = [
  {
    key: '1',
    date: '2026-01-19 22:30:15',
    type: 'DEPOSIT',
    amount: 5000,
    status: 'COMPLETED',
    balance: 15420,
    description: 'Deposit via UPI',
  },
  {
    key: '2',
    date: '2026-01-19 21:15:42',
    type: 'TRADE_WIN',
    amount: 850,
    status: 'COMPLETED',
    balance: 10420,
    description: 'EUR/USD - UP',
  },
  {
    key: '3',
    date: '2026-01-19 20:45:30',
    type: 'TRADE_LOSS',
    amount: -500,
    status: 'COMPLETED',
    balance: 9570,
    description: 'BTC/USD - DOWN',
  },
  {
    key: '4',
    date: '2026-01-19 19:20:18',
    type: 'BONUS',
    amount: 2000,
    status: 'COMPLETED',
    balance: 10070,
    description: 'Welcome Bonus - WELCOME100',
  },
  {
    key: '5',
    date: '2026-01-19 18:10:05',
    type: 'WITHDRAW',
    amount: -3000,
    status: 'PENDING',
    balance: 8070,
    description: 'Withdraw to Bank Account',
  },
];

const TransactionHistory: React.FC = () => {
  const [filteredType, setFilteredType] = useState<string>('ALL');

  const getTypeColor = (type: string) => {
    const colors = {
      DEPOSIT: '#10b981',
      WITHDRAW: '#ef4444',
      TRADE_WIN: '#3b82f6',
      TRADE_LOSS: '#f59e0b',
      BONUS: '#8b5cf6',
      TRANSFER: '#06b6d4',
    };
    return colors[type as keyof typeof colors] || '#64748b';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      COMPLETED: 'success',
      PENDING: 'processing',
      FAILED: 'error',
    };
    return colors[status as keyof typeof colors] || 'default';
  };

  const columns: ColumnsType<Transaction> = [
    {
      title: 'Date & Time',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <Text style={{ color: '#f1f5f9', fontSize: '13px' }}>
          {dayjs(date).format('MMM DD, YYYY HH:mm')}
        </Text>
      ),
      width: 180,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag
          color={getTypeColor(type)}
          style={{
            borderRadius: '6px',
            padding: '4px 12px',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          {type.replace('_', ' ')}
        </Tag>
      ),
      width: 140,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => (
        <Text style={{ color: '#94a3b8', fontSize: '13px' }}>{text}</Text>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <Text
          style={{
            color: amount >= 0 ? '#10b981' : '#ef4444',
            fontSize: '14px',
            fontWeight: 600,
            fontFamily: 'monospace',
          }}
        >
          {amount >= 0 ? '+' : ''}₹{Math.abs(amount).toFixed(2)}
        </Text>
      ),
      width: 140,
      align: 'right',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)} style={{ borderRadius: '6px' }}>
          {status}
        </Tag>
      ),
      width: 120,
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (balance: number) => (
        <Text
          style={{
            color: '#f1f5f9',
            fontSize: '14px',
            fontWeight: 600,
            fontFamily: 'monospace',
          }}
        >
          ₹{balance.toFixed(2)}
        </Text>
      ),
      width: 140,
      align: 'right',
    },
  ];

  const filteredData =
    filteredType === 'ALL'
      ? mockTransactions
      : mockTransactions.filter((t) => t.type === filteredType);

  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Title level={4} style={{ margin: 0, color: '#f1f5f9' }}>
            Transaction History
          </Title>
          <Space wrap>
            <Select
              defaultValue="ALL"
              style={{ width: 150 }}
              onChange={setFilteredType}
              options={[
                { value: 'ALL', label: 'All Types' },
                { value: 'DEPOSIT', label: 'Deposits' },
                { value: 'WITHDRAW', label: 'Withdrawals' },
                { value: 'TRADE_WIN', label: 'Wins' },
                { value: 'TRADE_LOSS', label: 'Losses' },
                { value: 'BONUS', label: 'Bonuses' },
              ]}
            />
            <RangePicker style={{ width: 280 }} />
            <Button icon={<DownloadOutlined />}>Export</Button>
          </Space>
        </div>
      }
      style={{
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        border: '1px solid #334155',
        borderRadius: '16px',
      }}
      styles={{ body: { padding: '24px' } }}
    >
      <Table
        columns={columns}
        dataSource={filteredData}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `Total ${total} transactions`,
        }}
        style={{
          background: 'transparent',
        }}
      />
    </Card>
  );
};

export default TransactionHistory;
