import React from 'react';
import { Button, Row, Col, Card, Statistic } from 'antd';
import { SearchOutlined, HomeOutlined, FileProtectOutlined, CameraOutlined, HeartOutlined, StarOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <SearchOutlined style={{ fontSize: 48, color: '#1890ff' }} />,
      title: '附近寄养家庭',
      description: '智能筛选附近优质寄养家庭，查看环境照片和真实评价，找到最适合您爱宠的寄养选择。'
    },
    {
      icon: <FileProtectOutlined style={{ fontSize: 48, color: '#52c41a' }} />,
      title: '在线签约保障',
      description: '标准合同在线签署，押金平台托管，寄养结束确认后退款，保障双方权益。'
    },
    {
      icon: <CameraOutlined style={{ fontSize: 48, color: '#fa8c16' }} />,
      title: '每日照片更新',
      description: '寄养期间每日上传宠物照片和视频，让您随时了解爱宠状态，寄养更放心。'
    },
    {
      icon: <HeartOutlined style={{ fontSize: 48, color: '#eb2f96' }} />,
      title: '健康记录管理',
      description: '完整的宠物健康档案管理，疫苗、体检记录一目了然，寄养家庭可随时查看。'
    }
  ];

  const stats = [
    { label: '寄养家庭', value: '1,200+' },
    { label: '成功寄养', value: '50,000+' },
    { label: '好评率', value: '98%' },
    { label: '覆盖城市', value: '50+' }
  ];

  return (
    <div>
      <div className="hero-section">
        <div className="container">
          <h1 className="hero-title">🐾 城市宠物寄养共享平台</h1>
          <p className="hero-subtitle">让每一只宠物都能得到最好的照顾，让每一次出行都安心无忧</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Button type="primary" size="large" icon={<SearchOutlined />} onClick={() => navigate('/fosters')}>
              寻找寄养家庭
            </Button>
            <Button size="large" onClick={() => navigate('/register')}>
              成为寄养家庭
            </Button>
          </div>
        </div>
      </div>

      <div className="feature-section">
        <div className="container">
          <h2 className="section-title">平台特色</h2>
          <Row gutter={[24, 24]}>
            {features.map((feature, index) => (
              <Col xs={24} sm={12} lg={6} key={index}>
                <Card className="feature-card" bordered={false}>
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-desc">{feature.description}</p>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      <div style={{ background: '#f5f7fa', padding: '48px 0' }}>
        <div className="container">
          <h2 className="section-title">平台数据</h2>
          <Row gutter={[16, 16]}>
            {stats.map((stat, index) => (
              <Col xs={12} sm={6} key={index}>
                <Card className="text-center">
                  <Statistic title={stat.label} value={stat.value} valueStyle={{ fontSize: '32px', fontWeight: 'bold' }} />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      <div className="feature-section">
        <div className="container">
          <h2 className="section-title">使用流程</h2>
          <Row gutter={[24, 24]}>
            <Col xs={24} sm={8}>
              <Card className="text-center">
                <div style={{ fontSize: 48, marginBottom: 16 }}>1️⃣</div>
                <h3>发布寄养需求</h3>
                <p className="feature-desc">宠物主人填写宠物信息和寄养时间，发布寄养需求</p>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center">
                <div style={{ fontSize: 48, marginBottom: 16 }}>2️⃣</div>
                <h3>选择寄养家庭</h3>
                <p className="feature-desc">浏览附近寄养家庭，查看评价，选择最适合的一家</p>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card className="text-center">
                <div style={{ fontSize: 48, marginBottom: 16 }}>3️⃣</div>
                <h3>在线签约托管</h3>
                <p className="feature-desc">在线签署合同，押金平台托管，保障双方权益</p>
              </Card>
            </Col>
          </Row>
        </div>
      </div>

      <div className="hero-section" style={{ padding: '40px 0' }}>
        <div className="container text-center">
          <h2 style={{ color: 'white', fontSize: '28px', marginBottom: '16px' }}>准备好为您的爱宠找到温暖的家了吗？</h2>
          <Button type="primary" size="large" onClick={() => navigate('/fosters')}>
            立即开始
          </Button>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
