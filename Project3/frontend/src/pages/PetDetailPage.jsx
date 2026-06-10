import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Descriptions, Avatar, Tag, Button, List, Empty, Spin, Modal, Form, Input, Select, DatePicker, message } from 'antd';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const { Option } = Select;

function PetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [healthModalVisible, setHealthModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchPet();
  }, [id]);

  const fetchPet = async () => {
    try {
      const response = await axios.get(`/api/pets/${id}`);
      setPet(response.data);
    } catch (error) {
      console.error('Failed to fetch pet:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHealthRecord = async (values) => {
    try {
      await axios.post(`/api/pets/${id}/health-records`, {
        ...values,
        record_date: values.record_date.format('YYYY-MM-DD')
      });
      message.success('健康记录添加成功');
      setHealthModalVisible(false);
      form.resetFields();
      fetchPet();
    } catch (error) {
      message.error(error.response?.data?.message || '添加失败');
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

  const getRecordTypeColor = (type) => {
    const colors = {
      'vaccination': 'green',
      'checkup': 'blue',
      'treatment': 'orange',
      'surgery': 'red',
      'other': 'default'
    };
    return colors[type] || 'default';
  };

  const getRecordTypeLabel = (type) => {
    const labels = {
      'vaccination': '疫苗接种',
      'checkup': '体检',
      'treatment': '治疗',
      'surgery': '手术',
      'other': '其他'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="container page-container">
        <Empty description="宠物不存在" />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
        返回
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Card className="text-center card-shadow">
            <Avatar size={120} src={pet.avatar} style={{ marginBottom: 16 }}>
              {pet.name?.[0]}
            </Avatar>
            <h2 style={{ marginBottom: 8 }}>{pet.name}</h2>
            <div style={{ marginBottom: 16 }}>
              {getPetTypeTag(pet.type)}
              <Tag>{pet.breed || '未知品种'}</Tag>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card title="基本信息" className="card-shadow mb-24">
            <Descriptions column={2}>
              <Descriptions.Item label="类型">{pet.type}</Descriptions.Item>
              <Descriptions.Item label="品种">{pet.breed || '未知'}</Descriptions.Item>
              <Descriptions.Item label="年龄">{pet.age ? `${pet.age}岁` : '未知'}</Descriptions.Item>
              <Descriptions.Item label="体重">{pet.weight ? `${pet.weight}kg` : '未知'}</Descriptions.Item>
              <Descriptions.Item label="性别">{pet.gender || '未知'}</Descriptions.Item>
              <Descriptions.Item label="登记时间">
                {new Date(pet.created_at).toLocaleDateString()}
              </Descriptions.Item>
            </Descriptions>
            {pet.description && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                <h4 style={{ marginBottom: 8 }}>宠物描述</h4>
                <p style={{ color: '#666', lineHeight: 1.6 }}>{pet.description}</p>
              </div>
            )}
          </Card>

          <Card 
            title="健康记录" 
            className="card-shadow"
            extra={
              <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => setHealthModalVisible(true)}>
                添加记录
              </Button>
            }
          >
            {pet.health_records && pet.health_records.length > 0 ? (
              <List
                dataSource={pet.health_records}
                renderItem={(record) => (
                  <List.Item key={record.id}>
                    <List.Item.Meta
                      avatar={<Tag color={getRecordTypeColor(record.record_type)}>{getRecordTypeLabel(record.record_type)}</Tag>}
                      title={record.title}
                      description={record.description || '无详细描述'}
                    />
                    <div style={{ color: '#999' }}>
                      {record.record_date}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无健康记录" />
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="添加健康记录"
        open={healthModalVisible}
        onCancel={() => setHealthModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddHealthRecord}
        >
          <Form.Item name="record_type" label="记录类型" rules={[{ required: true, message: '请选择记录类型' }]}>
            <Select placeholder="请选择记录类型">
              <Option value="vaccination">疫苗接种</Option>
              <Option value="checkup">体检</Option>
              <Option value="treatment">治疗</Option>
              <Option value="surgery">手术</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入记录标题" />
          </Form.Item>

          <Form.Item name="record_date" label="日期" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="description" label="详细描述">
            <Input.TextArea rows={3} placeholder="请输入详细描述" />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              添加记录
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default PetDetailPage;
