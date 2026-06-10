import React from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, Space } from 'antd';
import { HomeOutlined, SearchOutlined, UserOutlined, AppstoreOutlined, FileTextOutlined, SettingOutlined, LogoutOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const { Header: AntHeader } = Layout;

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userMenu = [
    {
      key: 'profile',
      icon: <SettingOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile')
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  const getMenuItems = () => {
    const items = [
      { key: '/', icon: <HomeOutlined />, label: <Link to="/">首页</Link> },
      { key: '/fosters', icon: <SearchOutlined />, label: <Link to="/fosters">找寄养</Link> }
    ];

    if (user) {
      if (user.role === 'owner') {
        items.push(
          { key: '/my-pets', icon: <AppstoreOutlined />, label: <Link to="/my-pets">我的宠物</Link> },
          { key: '/create-request', icon: <FileTextOutlined />, label: <Link to="/create-request">发布寄养</Link> }
        );
      }
      items.push(
        { key: '/requests', icon: <FileTextOutlined />, label: <Link to="/requests">寄养订单</Link> }
      );
    }

    return items;
  };

  return (
    <AntHeader style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      background: '#001529',
      padding: '0 24px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ 
          color: 'white', 
          fontSize: '20px', 
          fontWeight: 'bold', 
          marginRight: '40px',
          cursor: 'pointer'
        }} onClick={() => navigate('/')}>
          🐾 宠物寄养平台
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={getMenuItems()}
          style={{ minWidth: 0, flex: 1, background: 'transparent' }}
        />
      </div>
      
      <div>
        {user ? (
          <Dropdown menu={{ items: userMenu }} placement="bottomRight">
            <Space style={{ cursor: 'pointer', color: 'white' }}>
              <Avatar icon={<UserOutlined />} src={user.avatar} />
              <span>{user.username}</span>
            </Space>
          </Dropdown>
        ) : (
          <Space>
            <Button type="text" style={{ color: 'white' }} onClick={() => navigate('/login')}>
              登录
            </Button>
            <Button type="primary" onClick={() => navigate('/register')}>
              注册
            </Button>
          </Space>
        )}
      </div>
    </AntHeader>
  );
}

export default Header;
