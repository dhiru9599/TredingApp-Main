'use client';

import React from 'react';
import { useLoginUser } from '@/service/UserService';
import { useDispatch } from 'react-redux';
import { setTokens } from '@/store/auth/AuthenticationSlice';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

const AddLoginUserForm: React.FC = () => {
  const [form] = Form.useForm();
  const loginMutation = useLoginUser();
  const dispatch = useDispatch();
  const router = useRouter();

  const handleSubmit = async (values: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync(values);
      
      if (response.success && response.tokens) {
        // Store tokens in Redux
        dispatch(setTokens({
          accessToken: response.tokens.accessToken,
          refreshToken: response.tokens.refreshToken,
        }));

        // Store in localStorage for persistence
        localStorage.setItem('auth-tokens', JSON.stringify(response.tokens));
        
        message.success('Login successful!');
        
        // Redirect to trading page
        router.push('/trading');
      }
    } catch (error: any) {
      message.error(error.message || 'Login failed. Please try again.');
    }
  };

  return (
    <Card
      style={{
        maxWidth: '450px',
        width: '100%',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        border: '1px solid #334155',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      }}
      styles={{ body: { padding: '40px' } }}
    >
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={2} style={{ color: '#f1f5f9', margin: 0, marginBottom: '8px' }}>
          Welcome Back
        </Title>
        <Text style={{ color: '#94a3b8', fontSize: '15px' }}>
          Login to start trading
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input
            prefix={<UserOutlined style={{ color: '#64748b' }} />}
            placeholder="Email"
            size="large"
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid #334155',
              color: '#f1f5f9',
            }}
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            { required: true, message: 'Please enter your password' },
            { min: 6, message: 'Password must be at least 6 characters' },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: '#64748b' }} />}
            placeholder="Password"
            size="large"
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid #334155',
              color: '#f1f5f9',
            }}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: '16px' }}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loginMutation.isPending}
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              border: 'none',
              height: '48px',
              fontSize: '16px',
              fontWeight: 600,
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
            }}
          >
            Login
          </Button>
        </Form.Item>

        <div style={{ textAlign: 'center' }}>
          <Text style={{ color: '#94a3b8', fontSize: '14px' }}>
            Don't have an account?{' '}
            <a
              href="/signup"
              style={{
                color: '#10b981',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Sign up
            </a>
          </Text>
        </div>
      </Form>
    </Card>
  );
};

export default AddLoginUserForm;
