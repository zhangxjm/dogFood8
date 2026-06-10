import React, { useState } from 'react';
import { Card, Form, Input, Button, Avatar, message, Row, Col, InputNumber, Tabs, Divider } from 'antd';
import { UserOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { TextArea } = Input;

function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await updateProfile(values);
      message.success('资料更新成功');
    } catch (error) {
      message.error(error.response?.data?.message || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const getInitialValues = () => {
    const values = {
      phone: user?.phone || '',
      avatar: user?.avatar || '',
      ...profile
    };
    return values;
  };

  if (!user) {
    return null;
  }

  const OwnerProfileForm = () => (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={getInitialValues()}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="real_name" label="真实姓名">
            <Input placeholder="请输入真实姓名" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="phone" label="联系电话">
            <Input prefix={<PhoneOutlined />} placeholder="请输入联系电话" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item name="city" label="所在城市">
        <Input prefix={<EnvironmentOutlined />} placeholder="请输入所在城市" />
      </Form.Item>

      <Form.Item name="address" label="详细地址">
        <Input placeholder="请输入详细地址" />
      </Form.Item>

      <Divider orientation="left">紧急联系人</Divider>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="emergency_contact_name" label="紧急联系人姓名">
            <Input placeholder="请输入紧急联系人姓名" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="emergency_contact_phone" label="紧急联系人电话">
            <Input placeholder="请输入紧急联系人电话" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          保存修改
        </Button>
      </Form.Item>
    </Form>
  );

  const FosterProfileForm = () => (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={getInitialValues()}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="real_name" label="真实姓名">
            <Input placeholder="请输入真实姓名" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="phone" label="联系电话">
            <Input prefix={<PhoneOutlined />} placeholder="请输入联系电话" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="city" label="所在城市">
            <Input prefix={<EnvironmentOutlined />} placeholder="请输入所在城市" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="experience_years" label="从业年限">
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入从业年限" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item name="address" label="详细地址">
        <Input placeholder="请输入详细地址" />
      </Form.Item>

      <Form.Item name="price_per_day" label="每日价格（元）">
        <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入每日寄养价格" />
      </Form.Item>

      <Form.Item name="description" label="个人介绍">
        <TextArea rows={4} placeholder="介绍一下您的寄养服务..." />
      </Form.Item>

      <Form.Item name="home_environment" label="家庭环境介绍">
        <TextArea rows={4} placeholder="介绍一下您的家庭环境..." />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          保存修改
        </Button>
      </Form.Item>
    </Form>
  );

  return (
    <div className="container page-container">
      <h1 style={{ marginBottom: 24 }}>个人中心</h1>
      
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Card className="card-shadow text-center">
            <Avatar size={100} src={user.avatar} icon={<UserOutlined />} style={{ marginBottom: 16 }} />
            <h2 style={{ marginBottom: 8 }}>{user.username}</h2>
            <p style={{ color: '#999', marginBottom: 16 }}>
              {user.role === 'owner' ? '宠物主人' : '寄养家庭'}
            </p>
            <p style={{ color: '#666' }}>📧 {user.email}</p>
            {profile?.real_name && <p style={{ color: '#666' }}>👤 {profile.real_name}</p>}
          </Card>

          <Card title="账号信息" className="card-shadow" style={{ marginTop: 24 }}>
            <p>用户名：{user.username}</p>
            <p>邮箱：{user.email}</p>
            <p>注册时间：{new Date(user.created_at).toLocaleDateString()}</p>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card title="编辑资料" className="card-shadow">
            {user.role === 'owner' ? <OwnerProfileForm /> : <FosterProfileForm />}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default ProfilePage;
