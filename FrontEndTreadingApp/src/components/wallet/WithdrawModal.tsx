'use client';

import React, { useEffect } from 'react';
import { Modal, Form, Input, Button, Typography, Space, Alert, Statistic } from 'antd';
import { DollarOutlined, WalletOutlined, WarningOutlined } from '@ant-design/icons';
import { useWithdraw } from '@/service/WalletService';
import { useGetWalletBalances } from '@/service/WalletService';

const { Text } = Typography;

interface WithdrawModalProps {
  visible: boolean;
  onClose: () => void;
}

const WithdrawModal: React.FC<WithdrawModalProps> = ({ visible, onClose }) => {
  const [form] = Form.useForm();
  const withdrawMutation = useWithdraw();
  const { data: walletData } = useGetWalletBalances();

  const winningWallet = walletData?.data?.wallets?.find(
    (w) => w.walletType === 'WINNING'
  );
  const availableBalance = winningWallet?.balance || 0;

  const handleSubmit = async (values: { amount: number }) => {
    try {
      await withdrawMutation.mutateAsync({
        amount: values.amount,
      });
      form.resetFields();
      onClose();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      form.resetFields();
    }
  }, [visible, form]);

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <WalletOutlined style={{ color: '#10b981' }} />
          <span>Withdraw Funds</span>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={500}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {/* Available Balance Display */}
        <div
          style={{
            background: 'linear-gradient(135deg, #10b98120 0%, #05966920 100%)',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '24px',
            border: '1px solid #10b98150',
            textAlign: 'center',
          }}
        >
          <Text style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: '8px' }}>
            Available to Withdraw
          </Text>
          <Statistic
            value={availableBalance}
            precision={2}
            prefix="₹"
            valueStyle={{
              color: '#10b981',
              fontSize: '32px',
              fontWeight: 'bold',
            }}
          />
          <Text type="secondary" style={{ fontSize: '11px' }}>
            From Winning Wallet
          </Text>
        </div>

        {/* Warning Alert */}
        <Alert
          message="Withdrawal Information"
          description="Only funds from your Winning Wallet can be withdrawn. Withdrawals are processed within 24-48 hours."
          type="info"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: '16px' }}
        />

        {/* Amount Input */}
        <Form.Item
          label="Withdrawal Amount"
          name="amount"
          rules={[
            { required: true, message: 'Please enter withdrawal amount' },
            {
              type: 'number',
              min: 500,
              message: 'Minimum withdrawal: ₹500',
            },
            {
              type: 'number',
              max: availableBalance,
              message: `Maximum withdrawal: ₹${availableBalance.toFixed(2)}`,
            },
          ]}
        >
          <Input
            prefix="₹"
            type="number"
            placeholder="Enter amount"
            size="large"
            disabled={availableBalance < 500}
          />
        </Form.Item>

        {/* Insufficient Balance Warning */}
        {availableBalance < 500 && (
          <Alert
            message="Insufficient Balance"
            description="You need at least ₹500 in your Winning Wallet to make a withdrawal."
            type="warning"
            showIcon
            style={{ marginBottom: '16px' }}
          />
        )}

        {/* Quick Amount Buttons */}
        {availableBalance >= 500 && (
          <div style={{ marginBottom: '16px' }}>
            <Text style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', display: 'block' }}>
              Quick Select:
            </Text>
            <Space wrap>
              {[500, 1000, 2000, 5000].map((amount) => (
                <Button
                  key={amount}
                  size="small"
                  onClick={() => form.setFieldsValue({ amount })}
                  disabled={amount > availableBalance}
                >
                  ₹{amount}
                </Button>
              ))}
              <Button
                size="small"
                type="dashed"
                onClick={() => form.setFieldsValue({ amount: availableBalance })}
              >
                Max (₹{availableBalance.toFixed(2)})
              </Button>
            </Space>
          </div>
        )}

        {/* Submit Button */}
        <Form.Item style={{ marginBottom: 0 }}>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={withdrawMutation.isPending}
              disabled={availableBalance < 500}
              size="large"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                border: 'none',
              }}
            >
              Withdraw Now
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default WithdrawModal;
