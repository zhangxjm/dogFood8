import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Avatar, Rate, Button, Tag, Descriptions, Image, List, Empty, Spin, message, Divider } from 'antd';
import { EnvironmentOutlined, CalendarOutlined, PhoneOutlined, StarOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function FosterDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [foster, setFoster] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchFoster();
  }, [id]);

  const fetchFoster = async () => {
    try {
      const response = await axios.get(`/api/fosters/${id}`);
      setFoster(response.data);
    } catch (error) {
      console.error('Failed to fetch foster:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await axios.post(`/api/requests/${requestId}/accept`);
      message.success('接单成功');
      navigate('/requests');
    } catch (error) {
      message.error(error.response?.data?.message || '接单失败');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!foster) {
    return (
      <div className="container page-container">
        <Empty description="寄养家庭不存在" />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <Button onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
        ← 返回
      </Button>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card className="card-shadow mb-24">
            <Row gutter={[16, 16]}>
              <Col>
                <Avatar size={80} src={foster.avatar}>
                  {foster.username?.[0]}
                </Avatar>
              </Col>
              <Col flex="auto">
                <h2 style={{ marginBottom: 8 }}>
                  {foster.real_name || foster.username}
                  <Tag color="green" style={{ marginLeft: 12 }}>已认证</Tag>
                </h2>
                <div style={{ marginBottom: 8 }}>
                  <Rate disabled value={foster.rating} />
                  <span style={{ marginLeft: 8 }}>
                    {foster.rating?.toFixed(1)} 分 · {foster.review_count} 条评价
                  </span>
                </div>
                <div style={{ color: '#666' }}>
                  <EnvironmentOutlined /> {foster.city} {foster.address}
                </div>
              </Col>
              <Col>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 'bold', color: '#fa8c16' }}>
                    ¥{foster.price_per_day}
                  </div>
                  <div style={{ color: '#999' }}>每天</div>
                </div>
              </Col>
            </Row>
          </Card>

          <Card title="寄养家庭介绍" className="card-shadow mb-24">
            <p style={{ lineHeight: 1.8, color: '#555' }}>{foster.description}</p>
          </Card>

          <Card title="家庭环境" className="card-shadow mb-24">
            <p style={{ marginBottom: 16, color: '#555' }}>{foster.home_environment}</p>
            {foster.photos && foster.photos.length > 0 ? (
              <Row gutter={[8, 8]}>
                {foster.photos.map((photo, index) => (
                  <Col xs={12} sm={8} key={photo.id}>
                    <div
                      style={{
                        borderRadius: 8,
                        overflow: 'hidden',
                        cursor: 'pointer',
                        aspectRatio: '4/3'
                      }}
                      onClick={() => setSelectedImage(photo.photo_url)}
                    >
                      <Image
                        src={photo.photo_url}
                        alt={`环境照片${index + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        preview={false}
                      />
                    </div>
                    {photo.description && (
                      <p style={{ marginTop: 4, fontSize: 12, color: '#999', textAlign: 'center' }}>
                        {photo.description}
                      </p>
                    )}
                  </Col>
                ))}
              </Row>
            ) : (
              <Empty description="暂无照片" />
            )}
          </Card>

          <Card title={`用户评价 (${foster.review_count})`} className="card-shadow">
            {foster.reviews && foster.reviews.length > 0 ? (
              <List
                dataSource={foster.reviews}
                renderItem={(review) => (
                  <List.Item key={review.id}>
                    <List.Item.Meta
                      avatar={<Avatar src={review.avatar}>{review.username?.[0]}</Avatar>}
                      title={
                        <div>
                          <span style={{ marginRight: 12 }}>{review.username}</span>
                          <Rate disabled value={review.rating} style={{ fontSize: 14 }} />
                        </div>
                      }
                      description={review.comment}
                    />
                    <div style={{ color: '#999', fontSize: 12 }}>
                      {new Date(review.created_at).toLocaleDateString()}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无评价" />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            <Card className="card-shadow">
              <h3 style={{ marginBottom: 16 }}>寄养信息</h3>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="从业经验">
                  {foster.experience_years} 年
                </Descriptions.Item>
                <Descriptions.Item label="每日价格">
                  <span style={{ color: '#fa8c16', fontWeight: 'bold' }}>
                    ¥{foster.price_per_day}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="联系方式">
                  <PhoneOutlined /> {foster.phone}
                </Descriptions.Item>
                <Descriptions.Item label="评分">
                  <Rate disabled value={foster.rating} style={{ fontSize: 14 }} />
                </Descriptions.Item>
                <Descriptions.Item label="评价数">
                  {foster.review_count} 条
                </Descriptions.Item>
              </Descriptions>
              
              <Divider style={{ margin: '16px 0' }} />
              
              {user && user.role === 'owner' ? (
                <Button 
                  type="primary" 
                  size="large" 
                  block
                  onClick={() => navigate('/create-request')}
                >
                  发布寄养需求
                </Button>
              ) : !user ? (
                <Button 
                  type="primary" 
                  size="large" 
                  block
                  onClick={() => navigate('/login')}
                >
                  登录后发布需求
                </Button>
              ) : null}
            </Card>
          </div>
        </Col>
      </Row>

      {selectedImage && (
        <Image
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: true,
            onVisibleChange: (visible) => !visible && setSelectedImage(null),
          }}
          src={selectedImage}
        />
      )}
    </div>
  );
}

export default FosterDetailPage;
