'use client';

import React from 'react';
import { useCreateNewUser } from '@/service/UserService';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

const AddSignupUserForm: React.FC = () => {
  const [form] = Form.useForm();
  const signupMutation = useCreateNewUser();
  const router = useRouter();

  const handleSubmit = async (values: SignupFormValues) => {
    try {
      const payload = {
        name: {
          first: values.firstName,
          last: values.lastName,
        },
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: 'USER',
      };

      const response = await signupMutation.mutateAsync(payload);
      
      if (response.success) {
        message.success('Account created successfully! Please login.');
        router.push('/login');
      }
    } catch (error: any) {
      message.error(error.message || 'Signup failed. Please try again.');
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
          Create Account
        </Title>
        <Text style={{ color: '#94a3b8', fontSize: '15px' }}>
          Join our trading platform
        </Text>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Form.Item
            name="firstName"
            rules={[{ required: true, message: 'Required' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#64748b' }} />}
              placeholder="First Name"
              size="large"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid #334155',
                color: '#f1f5f9',
              }}
            />
          </Form.Item>

          <Form.Item
            name="lastName"
            rules={[{ required: true, message: 'Required' }]}
          >
            <Input
              placeholder="Last Name"
              size="large"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid #334155',
                color: '#f1f5f9',
              }}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#64748b' }} />}
            placeholder="Email"
            size="large"
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid #334155',
              color: '#f1f5f9',
            }}
          />
        </Form.Item>

        <Form.Item name="phone">
          <Input
            prefix={<PhoneOutlined style={{ color: '#64748b' }} />}
            placeholder="Phone (Optional)"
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

        <Form.Item
          name="confirmPassword"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Please confirm your password' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Passwords do not match'));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined style={{ color: '#64748b' }} />}
            placeholder="Confirm Password"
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
            loading={signupMutation.isPending}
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
            Create Account
          </Button>
        </Form.Item>

        <div style={{ textAlign: 'center' }}>
          <Text style={{ color: '#94a3b8', fontSize: '14px' }}>
            Already have an account?{' '}
            <a
              href="/login"
              style={{
                color: '#10b981',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Login
            </a>
          </Text>
        </div>
      </Form>
    </Card>
  );
};

export default AddSignupUserForm;
