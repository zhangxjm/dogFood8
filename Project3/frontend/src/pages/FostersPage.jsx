import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Input, Button, Select, Slider, Rate, Avatar, Pagination, Empty, Spin } from 'antd';
import { SearchOutlined, EnvironmentOutlined, StarOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Search } = Input;
const { Option } = Select;

function FostersPage() {
  const [fosters, setFosters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [city, setCity] = useState('');
  const [priceRange, setPriceRange] = useState([0, 500]);
  const navigate = useNavigate();

  const fetchFosters = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: pageSize,
        city: city || undefined,
        minPrice: priceRange[0] || undefined,
        maxPrice: priceRange[1] || undefined
      };
      const response = await axios.get('/api/fosters', { params });
      setFosters(response.data.fosters);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to fetch fosters:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFosters();
  }, [page]);

  const handleSearch = () => {
    setPage(1);
    fetchFosters();
  };

  const handlePageChange = (page) => {
    setPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="container page-container">
      <h1 style={{ marginBottom: 24 }}>寻找寄养家庭</h1>
      
      <div className="search-bar card-shadow">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8}>
            <Search
              placeholder="输入城市搜索"
              allowClear
              enterButton={<Button type="primary" icon={<SearchOutlined />}>搜索</Button>}
              size="large"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onSearch={handleSearch}
            />
          </Col>
          <Col xs={24} sm={10}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ whiteSpace: 'nowrap' }}>价格范围：</span>
              <Slider
                range
                min={0}
                max={500}
                step={10}
                value={priceRange}
                onChange={setPriceRange}
                style={{ flex: 1 }}
              />
              <span style={{ whiteSpace: 'nowrap', minWidth: 80 }}>
                ¥{priceRange[0]}-{priceRange[1]}/天
              </span>
            </div>
          </Col>
          <Col xs={24} sm={6}>
            <Button block onClick={handleSearch}>
              筛选
            </Button>
          </Col>
        </Row>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <Spin size="large" />
        </div>
      ) : fosters.length === 0 ? (
        <Empty description="暂无寄养家庭" style={{ padding: '60px 0' }} />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {fosters.map((foster) => (
              <Col xs={24} sm={12} lg={8} key={foster.id}>
                <Card
                  hoverable
                  className="foster-card"
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: foster.photos?.[0]?.photo_url ? 
                        `url(${foster.photos[0].photo_url}) center/cover` : 
                        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: 48
                    }}>
                      {!foster.photos?.[0]?.photo_url && <HomeOutlined />}
                    </div>
                  }
                  onClick={() => navigate(`/fosters/${foster.id}`)}
                >
                  <Card.Meta
                    avatar={<Avatar src={foster.avatar}>{foster.username?.[0]}</Avatar>}
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{foster.real_name || foster.username}</span>
                        <span style={{ color: '#fa8c16', fontWeight: 'bold', fontSize: 18 }}>
                          ¥{foster.price_per_day}/天
                        </span>
                      </div>
                    }
                    description={
                      <div>
                        <div style={{ marginBottom: 8 }}>
                          <EnvironmentOutlined style={{ color: '#999' }} /> 
                          <span style={{ marginLeft: 4, color: '#666' }}>{foster.city}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                          <Rate disabled value={foster.rating} style={{ fontSize: 14 }} />
                          <span style={{ marginLeft: 8, color: '#666' }}>
                            {foster.rating?.toFixed(1)} ({foster.review_count}条评价)
                          </span>
                        </div>
                        <div style={{ color: '#666', fontSize: 13 }}>
                          从业{foster.experience_years}年经验
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>

          {total > pageSize && (
            <div style={{ textAlign: 'center', marginTop: 32 }}>
              <Pagination
                current={page}
                total={total}
                pageSize={pageSize}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default FostersPage;
