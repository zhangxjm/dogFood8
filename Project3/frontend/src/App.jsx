import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Spin } from 'antd';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FostersPage from './pages/FostersPage';
import FosterDetailPage from './pages/FosterDetailPage';
import MyPetsPage from './pages/MyPetsPage';
import PetDetailPage from './pages/PetDetailPage';
import RequestsPage from './pages/RequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import CreateRequestPage from './pages/CreateRequestPage';
import ProfilePage from './pages/ProfilePage';
import ContractPage from './pages/ContractPage';

const { Content, Footer } = Layout;

function PrivateRoute({ children, requireRole }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (requireRole && user.role !== requireRole) {
    return <Navigate to="/" />;
  }
  
  return children;
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header />
      <Content>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/fosters" element={<FostersPage />} />
          <Route path="/fosters/:id" element={<FosterDetailPage />} />
          
          <Route path="/my-pets" element={
            <PrivateRoute requireRole="owner">
              <MyPetsPage />
            </PrivateRoute>
          } />
          <Route path="/pets/:id" element={
            <PrivateRoute>
              <PetDetailPage />
            </PrivateRoute>
          } />
          
          <Route path="/requests" element={
            <PrivateRoute>
              <RequestsPage />
            </PrivateRoute>
          } />
          <Route path="/requests/:id" element={
            <PrivateRoute>
              <RequestDetailPage />
            </PrivateRoute>
          } />
          <Route path="/create-request" element={
            <PrivateRoute requireRole="owner">
              <CreateRequestPage />
            </PrivateRoute>
          } />
          
          <Route path="/contracts/:requestId" element={
            <PrivateRoute>
              <ContractPage />
            </PrivateRoute>
          } />
          
          <Route path="/profile" element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Content>
      <Footer style={{ textAlign: 'center', background: '#001529', color: 'white' }}>
        城市宠物寄养共享平台 ©{new Date().getFullYear()} 让每一只宠物都能得到最好的照顾
      </Footer>
    </Layout>
  );
}

export default App;
