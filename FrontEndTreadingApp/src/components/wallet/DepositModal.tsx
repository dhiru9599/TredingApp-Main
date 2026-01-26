'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Typography, Space, Alert, Divider } from 'antd';
import { DollarOutlined, TagOutlined, GiftOutlined } from '@ant-design/icons';
import { useDeposit } from '@/service/WalletService';
import { useValidatePromoCode, type PromoCodeValidationResponse } from '@/service/PromoCodeService';

const { Text, Title } = Typography;

interface DepositModalProps {
  visible: boolean;
  onClose: () => void;
}

const DepositModal: React.FC<DepositModalProps> = ({ visible, onClose }) => {
  const [form] = Form.useForm();
  const [promoCode, setPromoCode] = useState('');
  const [promoData, setPromoData] = useState<PromoCodeValidationResponse | null>(null);
  const [bonusPreview, setBonusPreview] = useState(0);

  const depositMutation = useDeposit();
  const validatePromoMutation = useValidatePromoCode();

  const handleValidatePromo = async () => {
    if (!promoCode.trim()) {
      setPromoData(null);
      return;
    }

    try {
      const result = await validatePromoMutation.mutateAsync({ code: promoCode });
      if (result.data.valid) {
        setPromoData(result.data);
      } else {
        setPromoData(null);
      }
    } catch (error) {
      setPromoData(null);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const amount = parseFloat(e.target.value) || 0;
    if (promoData?.bonusPercentage) {
      setBonusPreview((amount * promoData.bonusPercentage) / 100);
    } else {
      setBonusPreview(0);
    }
  };

  const handleSubmit = async (values: { amount: number }) => {
    try {
      await depositMutation.mutateAsync({
        amount: values.amount,
        promoCode: promoData?.code,
      });
      form.resetFields();
      setPromoCode('');
      setPromoData(null);
      setBonusPreview(0);
      onClose();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleClose = () => {
    form.resetFields();
    setPromoCode('');
    setPromoData(null);
    setBonusPreview(0);
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      form.resetFields();
      setPromoCode('');
      setPromoData(null);
      setBonusPreview(0);
    }
  }, [visible, form]);

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <DollarOutlined style={{ color: '#10b981' }} />
          <span>Deposit Funds</span>
        </div>
      }
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={500}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {/* Promo Code Section */}
        <Form.Item label="Promo Code (Optional)">
          <Space.Compact style={{ width: '100%' }}>
            <Input
              prefix={<TagOutlined />}
              placeholder="Enter promo code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              onBlur={handleValidatePromo}
            />
            <Button
              type="primary"
              onClick={handleValidatePromo}
              loading={validatePromoMutation.isPending}
            >
              Apply
            </Button>
          </Space.Compact>
        </Form.Item>

        {/* Promo Code Details */}
        {promoData && promoData.valid && (
          <Alert
            message="Promo Code Applied!"
            description={
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Text>
                  <GiftOutlined style={{ color: '#10b981', marginRight: '8px' }} />
                  <strong>{promoData.bonusPercentage}% Bonus</strong>
                </Text>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Min: ₹{promoData.minDepositAmount} | Max: ₹{promoData.maxDepositAmount}
                </Text>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Wagering: {promoData.wageringMultiplier}x
                </Text>
              </Space>
            }
            type="success"
            showIcon
            style={{ marginBottom: '16px' }}
          />
        )}

        {/* Amount Input */}
        <Form.Item
          label="Deposit Amount"
          name="amount"
          rules={[
            { required: true, message: 'Please enter deposit amount' },
            {
              type: 'number',
              min: promoData?.minDepositAmount || 100,
              message: `Minimum deposit: ₹${promoData?.minDepositAmount || 100}`,
            },
            {
              type: 'number',
              max: promoData?.maxDepositAmount || 100000,
              message: `Maximum deposit: ₹${promoData?.maxDepositAmount || 100000}`,
            },
          ]}
        >
          <Input
            prefix="₹"
            type="number"
            placeholder="Enter amount"
            size="large"
            onChange={handleAmountChange}
          />
        </Form.Item>

        {/* Bonus Preview */}
        {bonusPreview > 0 && (
          <div
            style={{
              background: 'linear-gradient(135deg, #10b98120 0%, #059669 20 100%)',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '16px',
              border: '1px solid #10b98150',
            }}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Text style={{ fontSize: '12px', color: '#64748b' }}>You will receive:</Text>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text>Deposit Amount:</Text>
                <Text strong>₹{form.getFieldValue('amount') || 0}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#10b981' }}>Bonus Amount:</Text>
                <Text strong style={{ color: '#10b981' }}>
                  +₹{bonusPreview.toFixed(2)}
                </Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text strong>Total:</Text>
                <Text strong style={{ fontSize: '18px', color: '#10b981' }}>
                  ₹{((form.getFieldValue('amount') || 0) + bonusPreview).toFixed(2)}
                </Text>
              </div>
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
              loading={depositMutation.isPending}
              size="large"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                border: 'none',
              }}
            >
              Deposit Now
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default DepositModal;
