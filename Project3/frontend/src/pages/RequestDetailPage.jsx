import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Descriptions, Avatar, Tag, Button, List, Image, Empty, Spin, message, Modal, Form, Input, DatePicker, Upload, Divider, Rate } from 'antd';
import { ArrowLeftOutlined, CameraOutlined, FileTextOutlined, CheckCircleOutlined, PlayCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import dayjs from 'dayjs';

function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [reviewForm] = Form.useForm();
  const [uploadedPhotos, setUploadedPhotos] = useState([]);

  useEffect(() => {
    fetchRequest();
  }, [id]);

  const fetchRequest = async () => {
    try {
      const response = await axios.get(`/api/requests/${id}`);
      setRequest(response.data);
    } catch (error) {
      console.error('Failed to fetch request:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'open': '招募中',
      'accepted': '已接单',
      'in_progress': '进行中',
      'completed': '已完成'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      'open': 'blue',
      'accepted': 'cyan',
      'in_progress': 'orange',
      'completed': 'green'
    };
    return colorMap[status] || 'default';
  };

  const handleAccept = async () => {
    try {
      await axios.post(`/api/requests/${id}/accept`);
      message.success('接单成功');
      fetchRequest();
    } catch (error) {
      message.error(error.response?.data?.message || '接单失败');
    }
  };

  const handleStart = async () => {
    try {
      await axios.post(`/api/requests/${id}/start`);
      message.success('寄养服务已开始');
      fetchRequest();
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleComplete = async () => {
    try {
      await axios.post(`/api/requests/${id}/complete`);
      message.success('寄养服务已完成，押金已退还');
      fetchRequest();
    } catch (error) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleSubmitDailyUpdate = async (values) => {
    try {
      const data = {
        content: values.content,
        update_date: values.update_date.format('YYYY-MM-DD'),
        photos: uploadedPhotos
      };
      await axios.post(`/api/daily-updates/request/${id}`, data);
      message.success('每日更新发布成功');
      setUpdateModalVisible(false);
      setUploadedPhotos([]);
      form.resetFields();
      fetchRequest();
    } catch (error) {
      message.error(error.response?.data?.message || '发布失败');
    }
  };

  const handleSubmitReview = async (values) => {
    try {
      await axios.post(`/api/reviews/request/${id}`, values);
      message.success('评价发布成功');
      setReviewModalVisible(false);
      reviewForm.resetFields();
      fetchRequest();
    } catch (error) {
      message.error(error.response?.data?.message || '评价失败');
    }
  };

  const handleUploadChange = ({ fileList }) => {
    const photos = fileList.map(file => file.url || file.response?.url);
    setUploadedPhotos(photos.filter(Boolean));
  };

  const days = request ? Math.ceil((new Date(request.end_date) - new Date(request.start_date)) / (1000 * 60 * 60 * 24)) : 0;
  const totalPrice = request && request.price ? request.price * days : 0;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="container page-container">
        <Empty description="订单不存在" />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
        返回
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card className="card-shadow mb-24">
            <div className="flex-between mb-16">
              <h2 style={{ marginBottom: 0 }}>{request.title}</h2>
              <Tag color={getStatusColor(request.status)} style={{ fontSize: 14, padding: '4px 12px' }}>
                {getStatusText(request.status)}
              </Tag>
            </div>
            <p style={{ color: '#666', marginBottom: 16 }}>{request.description}</p>
            
            <Descriptions column={2} size="small">
              <Descriptions.Item label="寄养时间">
                {request.start_date} ~ {request.end_date}（{days}天）
              </Descriptions.Item>
              {request.price && (
                <Descriptions.Item label="每日价格">
                  <span style={{ color: '#fa8c16', fontWeight: 'bold' }}>¥{request.price}</span>
                </Descriptions.Item>
              )}
              {request.price && (
                <Descriptions.Item label="预估总价">
                  <span style={{ color: '#fa8c16', fontWeight: 'bold', fontSize: 18 }}>¥{totalPrice}</span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title="宠物信息" className="card-shadow mb-24">
            <Row gutter={[16, 16]}>
              <Col>
                <Avatar size={80} src={request.pet_avatar}>{request.pet_name?.[0]}</Avatar>
              </Col>
              <Col flex="auto">
                <h3 style={{ marginBottom: 8 }}>{request.pet_name}</h3>
                <Tag>{request.pet_type}</Tag>
                <Tag>{request.pet_breed || '未知品种'}</Tag>
                <div style={{ marginTop: 8, color: '#666' }}>
                  <span style={{ marginRight: 16 }}>年龄：{request.pet_age ? `${request.pet_age}岁` : '未知'}</span>
                  <span>体重：{request.pet_weight ? `${request.pet_weight}kg` : '未知'}</span>
                </div>
                {request.pet_description && (
                  <p style={{ marginTop: 8, color: '#666' }}>{request.pet_description}</p>
                )}
              </Col>
            </Row>
          </Card>

          <Card 
            title="每日更新" 
            className="card-shadow mb-24"
            extra={
              user?.role === 'foster' && request.status === 'in_progress' && (
                <Button type="primary" size="small" icon={<CameraOutlined />} onClick={() => setUpdateModalVisible(true)}>
                  发布更新
                </Button>
              )
            }
          >
            {request.daily_updates && request.daily_updates.length > 0 ? (
              <List
                dataSource={request.daily_updates}
                renderItem={(update) => (
                  <List.Item key={update.id}>
                    <div className="daily-update-card" style={{ width: '100%' }}>
                      <div className="flex-between">
                        <strong>{update.update_date}</strong>
                        <span style={{ color: '#999', fontSize: 12 }}>
                          由 {update.foster_name} 发布
                        </span>
                      </div>
                      <p style={{ marginTop: 8, color: '#555' }}>{update.content}</p>
                      {update.photos && update.photos.length > 0 && (
                        <div className="photo-grid">
                          {update.photos.map((photo) => (
                            <Image key={photo.id} src={photo.photo_url} alt="宠物照片" />
                          ))}
                        </div>
                      )}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无每日更新" />
            )}
          </Card>

          <Card title="宠物健康记录" className="card-shadow">
            {request.pet_health_records && request.pet_health_records.length > 0 ? (
              <List
                dataSource={request.pet_health_records}
                renderItem={(record) => (
                  <List.Item key={record.id}>
                    <List.Item.Meta
                      title={record.title}
                      description={record.description || '无详细描述'}
                    />
                    <Tag>{record.record_date}</Tag>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无健康记录" />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            {user?.role === 'owner' && request.foster_name && (
              <Card title="寄养家庭" className="card-shadow mb-24">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar size={48} src={request.foster_avatar}>{request.foster_name?.[0]}</Avatar>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{request.foster_name}</div>
                    <div style={{ color: '#999', fontSize: 12 }}>{request.foster_phone}</div>
                  </div>
                </div>
              </Card>
            )}

            {user?.role === 'foster' && request.owner_name && (
              <Card title="宠物主人" className="card-shadow mb-24">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar size={48} src={request.owner_avatar}>{request.owner_name?.[0]}</Avatar>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{request.owner_name}</div>
                    <div style={{ color: '#999', fontSize: 12 }}>{request.owner_phone}</div>
                  </div>
                </div>
              </Card>
            )}

            {request.contract && (
              <Card title="合同信息" className="card-shadow mb-24">
                <p>押金金额：<strong style={{ color: '#fa8c16' }}>¥{request.contract.deposit_amount}</strong></p>
                <p>合同状态：
                  <Tag color={request.contract.status === 'signed' ? 'green' : 'orange'}>
                    {request.contract.status === 'signed' ? '已签署' : '待签署'}
                  </Tag>
                </p>
                <Button 
                  type="primary" 
                  block 
                  icon={<FileTextOutlined />}
                  onClick={() => navigate(`/contracts/${id}`)}
                >
                  查看合同详情
                </Button>
              </Card>
            )}

            <Card className="card-shadow">
              {user?.role === 'foster' && request.status === 'open' && (
                <Button type="primary" size="large" block onClick={handleAccept}>
                  接单
                </Button>
              )}

              {user?.role === 'owner' && request.status === 'accepted' && !request.contract && (
                <Button 
                  type="primary" 
                  size="large" 
                  block
                  onClick={() => navigate(`/contracts/${id}`)}
                >
                  签署合同
                </Button>
              )}

              {request.status === 'accepted' && request.contract?.status === 'signed' && (
                <Button type="primary" size="large" block onClick={handleStart}>
                  <PlayCircleOutlined /> 开始寄养服务
                </Button>
              )}

              {request.status === 'in_progress' && (
                <Button type="primary" size="large" block onClick={handleComplete}>
                  <CheckCircleOutlined /> 完成寄养服务
                </Button>
              )}

              {user?.role === 'owner' && request.status === 'completed' && (
                <Button 
                  type="primary" 
                  size="large" 
                  block 
                  onClick={() => setReviewModalVisible(true)}
                >
                  发表评价
                </Button>
              )}
            </Card>
          </div>
        </Col>
      </Row>

      <Modal
        title="发布每日更新"
        open={updateModalVisible}
        onCancel={() => setUpdateModalVisible(false)}
        footer={null}
        destroyOnClose
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitDailyUpdate}>
          <Form.Item name="update_date" label="日期" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} initialValue={dayjs()} />
          </Form.Item>
          <Form.Item name="content" label="今日情况" rules={[{ required: true, message: '请输入今日情况' }]}>
            <Input.TextArea rows={4} placeholder="描述一下宠物今天的情况..." />
          </Form.Item>
          <Form.Item label="上传照片">
            <Upload
              listType="picture-card"
              multiple
              action="/api/upload/image"
              headers={{ Authorization: `Bearer ${localStorage.getItem('token')}` }}
              onChange={handleUploadChange}
            >
              + 上传
            </Upload>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              发布
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="发表评价"
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={reviewForm} layout="vertical" onFinish={handleSubmitReview}>
          <Form.Item name="rating" label="评分" rules={[{ required: true, message: '请评分' }]}>
            <Rate />
          </Form.Item>
          <Form.Item name="comment" label="评价内容">
            <Input.TextArea rows={4} placeholder="分享一下您的寄养体验..." />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              提交评价
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default RequestDetailPage;
