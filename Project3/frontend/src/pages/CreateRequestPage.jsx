import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, DatePicker, Button, message, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

function CreateRequestPage() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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

  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      const data = {
        pet_id: values.pet_id,
        title: values.title,
        description: values.description,
        start_date: values.date_range[0].format('YYYY-MM-DD'),
        end_date: values.date_range[1].format('YYYY-MM-DD')
      };
      
      const response = await axios.post('/api/requests', data);
      message.success('寄养需求发布成功');
      navigate(`/requests/${response.data.id}`);
    } catch (error) {
      message.error(error.response?.data?.message || '发布失败');
    } finally {
      setSubmitting(false);
    }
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
      <h1 style={{ marginBottom: 24 }}>发布寄养需求</h1>
      
      <Card className="card-shadow" style={{ maxWidth: 600, margin: '0 auto' }}>
        {pets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <p>您还没有添加宠物，请先添加宠物</p>
            <Button type="primary" onClick={() => navigate('/my-pets')}>
              去添加宠物
            </Button>
          </div>
        ) : (
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
            initialValues={{}}
          >
            <Form.Item
              name="pet_id"
              label="选择宠物"
              rules={[{ required: true, message: '请选择宠物' }]}
            >
              <Select placeholder="请选择要寄养的宠物">
                {pets.map(pet => (
                  <Option key={pet.id} value={pet.id}>
                    {pet.name}（{pet.type} - {pet.breed || '未知品种'}）
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="title"
              label="需求标题"
              rules={[{ required: true, message: '请输入需求标题' }]}
            >
              <Input placeholder="例如：国庆假期金毛寄养" maxLength={50} />
            </Form.Item>

            <Form.Item
              name="date_range"
              label="寄养时间"
              rules={[{ required: true, message: '请选择寄养时间' }]}
            >
              <RangePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item
              name="description"
              label="详细描述"
              rules={[{ required: true, message: '请输入详细描述' }]}
            >
              <TextArea
                rows={5}
                placeholder="描述一下您的宠物习性、饮食要求、注意事项等..."
                maxLength={500}
              />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block loading={submitting} size="large">
                发布寄养需求
              </Button>
            </Form.Item>
          </Form>
        )}
      </Card>
    </div>
  );
}

export default CreateRequestPage;
