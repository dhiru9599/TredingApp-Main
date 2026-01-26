'use client';

import React from 'react';
import { useCreateNewUser } from '@/service/UserService';
import { Form, Input, Button, Card, Typography, message, Select } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface CreateUserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: 'USER' | 'ADMIN';
}

const AddCreateUserForm: React.FC = () => {
  const [form] = Form.useForm();
  const createUserMutation = useCreateNewUser();

  const handleSubmit = async (values: CreateUserFormValues) => {
    try {
      const payload = {
        name: {
          first: values.firstName,
          last: values.lastName,
        },
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: values.role,
      };

      const response = await createUserMutation.mutateAsync(payload);
      
      if (response.success) {
        message.success('User created successfully!');
        form.resetFields();
      }
    } catch (error: any) {
      message.error(error.message || 'Failed to create user. Please try again.');
    }
  };

  return (
    <Card
      title={
        <Title level={3} style={{ margin: 0, color: '#f1f5f9' }}>
          Create New User
        </Title>
      }
      style={{
        maxWidth: '600px',
        width: '100%',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
        border: '1px solid #334155',
        borderRadius: '16px',
      }}
      styles={{ body: { padding: '32px' } }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
        initialValues={{ role: 'USER' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Form.Item
            label={<Text style={{ color: '#94a3b8' }}>First Name</Text>}
            name="firstName"
            rules={[{ required: true, message: 'Please enter first name' }]}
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
            label={<Text style={{ color: '#94a3b8' }}>Last Name</Text>}
            name="lastName"
            rules={[{ required: true, message: 'Please enter last name' }]}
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
          label={<Text style={{ color: '#94a3b8' }}>Email</Text>}
          name="email"
          rules={[
            { required: true, message: 'Please enter email' },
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

        <Form.Item
          label={<Text style={{ color: '#94a3b8' }}>Phone (Optional)</Text>}
          name="phone"
        >
          <Input
            prefix={<PhoneOutlined style={{ color: '#64748b' }} />}
            placeholder="Phone Number"
            size="large"
            style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid #334155',
              color: '#f1f5f9',
            }}
          />
        </Form.Item>

        <Form.Item
          label={<Text style={{ color: '#94a3b8' }}>Password</Text>}
          name="password"
          rules={[
            { required: true, message: 'Please enter password' },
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
          label={<Text style={{ color: '#94a3b8' }}>Role</Text>}
          name="role"
          rules={[{ required: true, message: 'Please select a role' }]}
        >
          <Select
            size="large"
            style={{
              width: '100%',
            }}
            options={[
              { value: 'USER', label: 'User (Trader)' },
              { value: 'ADMIN', label: 'Admin' },
            ]}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, marginTop: '24px' }}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={createUserMutation.isPending}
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
            Create User
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default AddCreateUserForm;
