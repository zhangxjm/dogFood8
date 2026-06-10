import React, { useState, useEffect } from 'react';
import { Tabs, Card, List, Avatar, Tag, Button, Empty, Spin, Badge } from 'antd';
import { CalendarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== 'all') {
        params.status = activeTab;
      }
      const response = await axios.get('/api/requests/my-requests', { params });
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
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

  const tabItems = [
    { key: 'all', label: '全部订单' },
    { key: 'open', label: '招募中' },
    { key: 'accepted', label: '已接单' },
    { key: 'in_progress', label: '进行中' },
    { key: 'completed', label: '已完成' }
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <h1 style={{ marginBottom: 24 }}>寄养订单</h1>
      
      <Card className="card-shadow">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
        
        {requests.length === 0 ? (
          <Empty description="暂无订单" style={{ padding: '40px 0' }} />
        ) : (
          <List
            dataSource={requests}
            renderItem={(request) => (
              <List.Item
                key={request.id}
                onClick={() => navigate(`/requests/${request.id}`)}
                style={{ cursor: 'pointer', padding: '16px 0' }}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar size={64} src={request.pet_avatar}>
                      {request.pet_name?.[0]}
                    </Avatar>
                  }
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 16, fontWeight: 'bold' }}>{request.title}</span>
                      <Tag color={getStatusColor(request.status)}>
                        {getStatusText(request.status)}
                      </Tag>
                    </div>
                  }
                  description={
                    <div style={{ marginTop: 8 }}>
                      <p style={{ marginBottom: 4 }}>
                        🐾 {request.pet_name}（{request.pet_type}）
                      </p>
                      <p style={{ marginBottom: 4 }}>
                        <CalendarOutlined /> {request.start_date} ~ {request.end_date}
                      </p>
                      {request.price && (
                        <p>
                          💰 ¥{request.price}/天 · 总计约 ¥{request.price * Math.ceil((new Date(request.end_date) - new Date(request.start_date)) / (1000 * 60 * 60 * 24))}
                        </p>
                      )}
                      {user.role === 'owner' && request.foster_name && (
                        <p>寄养家庭：{request.foster_name}</p>
                      )}
                      {user.role === 'foster' && request.owner_name && (
                        <p>宠物主人：{request.owner_name}</p>
                      )}
                    </div>
                  }
                />
                <Button type="primary" size="small">
                  查看详情
                </Button>
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
}

export default RequestsPage;
