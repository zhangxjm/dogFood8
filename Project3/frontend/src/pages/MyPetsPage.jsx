import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Empty, Spin, Tag, Avatar, Modal, Form, Input, Select, InputNumber, message, Popconfirm } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Option } = Select;

function MyPetsPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await axios.get('/api/pets/my-pets');
      setPets(response.data);
    } catch (error) {
      console.error('Failed to fetch pets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingPet(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editingPet) {
        await axios.put(`/api/pets/${editingPet.id}`, values);
        message.success('宠物信息更新成功');
      } else {
        await axios.post('/api/pets', values);
        message.success('宠物添加成功');
      }
      setModalVisible(false);
      fetchPets();
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (petId) => {
    try {
      await axios.delete(`/api/pets/${petId}`);
      message.success('删除成功');
      fetchPets();
    } catch (error) {
      message.error(error.response?.data?.message || '删除失败');
    }
  };

  const getPetTypeTag = (type) => {
    const colors = {
      '狗': 'blue',
      '猫': 'purple',
      '兔子': 'green',
      '其他': 'default'
    };
    return <Tag color={colors[type] || 'default'}>{type}</Tag>;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="flex-between mb-24">
        <h1>我的宠物</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加宠物
        </Button>
      </div>

      {pets.length === 0 ? (
        <Empty description="还没有添加宠物，快去添加您的爱宠吧~" />
      ) : (
        <Row gutter={[16, 16]}>
          {pets.map((pet) => (
            <Col xs={24} sm={12} lg={8} key={pet.id}>
              <Card
                hoverable
                actions={[
                  <EyeOutlined key="view" onClick={() => navigate(`/pets/${pet.id}`)} />,
                  <DeleteOutlined key="delete" onClick={() => {
                    Popconfirm.confirm({
                      title: '确定删除这只宠物吗？',
                      onConfirm: () => handleDelete(pet.id)
                    });
                  }} />
                ]}
              >
                <Card.Meta
                  avatar={<Avatar size={64} src={pet.avatar}>{pet.name?.[0]}</Avatar>}
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18, fontWeight: 'bold' }}>{pet.name}</span>
                      {getPetTypeTag(pet.type)}
                    </div>
                  }
                  description={
                    <div style={{ marginTop: 8 }}>
                      <p style={{ marginBottom: 4 }}>品种：{pet.breed || '未知'}</p>
                      <p style={{ marginBottom: 4 }}>年龄：{pet.age ? `${pet.age}岁` : '未知'}</p>
                      <p style={{ marginBottom: 4 }}>体重：{pet.weight ? `${pet.weight}kg` : '未知'}</p>
                      <p>健康记录：{pet.health_records?.length || 0}条</p>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Modal
        title={editingPet ? '编辑宠物' : '添加宠物'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={editingPet || {}}
        >
          <Form.Item name="name" label="宠物名字" rules={[{ required: true, message: '请输入宠物名字' }]}>
            <Input placeholder="请输入宠物名字" />
          </Form.Item>

          <Form.Item name="type" label="宠物类型" rules={[{ required: true, message: '请选择宠物类型' }]}>
            <Select placeholder="请选择宠物类型">
              <Option value="狗">狗</Option>
              <Option value="猫">猫</Option>
              <Option value="兔子">兔子</Option>
              <Option value="其他">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="breed" label="品种">
            <Input placeholder="请输入品种" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="age" label="年龄（岁）">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="年龄" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="weight" label="体重（kg）">
                <InputNumber min={0} step={0.1} style={{ width: '100%' }} placeholder="体重" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="gender" label="性别">
            <Select placeholder="请选择性别">
              <Option value="公">公</Option>
              <Option value="母">母</Option>
            </Select>
          </Form.Item>

          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="描述一下您的宠物..." />
          </Form.Item>

          <Form.Item name="avatar" label="头像链接">
            <Input placeholder="请输入头像图片链接" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              {editingPet ? '保存修改' : '添加宠物'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default MyPetsPage;
