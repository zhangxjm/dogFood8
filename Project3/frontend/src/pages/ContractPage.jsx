import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, message, Tag, Divider, Result, Descriptions } from 'antd';
import { ArrowLeftOutlined, CheckCircleOutlined, ClockCircleOutlined, SafetyOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function ContractPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    fetchContract();
  }, [requestId]);

  const fetchContract = async () => {
    try {
      const response = await axios.get(`/api/contracts/request/${requestId}`);
      setContract(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setContract(null);
      } else {
        console.error('Failed to fetch contract:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async () => {
    setSigning(true);
    try {
      await axios.post(`/api/contracts/request/${requestId}`, {});
      message.success('合同创建成功，请等待对方签署');
      fetchContract();
    } catch (error) {
      message.error(error.response?.data?.message || '创建失败');
    } finally {
      setSigning(false);
    }
  };

  const handleSign = async () => {
    setSigning(true);
    try {
      await axios.post(`/api/contracts/${contract.id}/sign`);
      message.success('合同签署成功');
      fetchContract();
    } catch (error) {
      message.error(error.response?.data?.message || '签署失败');
    } finally {
      setSigning(false);
    }
  };

  const hasSigned = () => {
    if (!contract) return false;
    if (user.role === 'owner') {
      return contract.owner_signed === 1;
    } else {
      return contract.foster_signed === 1;
    }
  };

  const canSign = () => {
    if (!contract) return false;
    if (contract.status === 'signed') return false;
    return !hasSigned();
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
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
        返回
      </Button>

      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <Card className="card-shadow">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <SafetyOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
            <h1>宠物寄养服务合同</h1>
            <p style={{ color: '#999' }}>合同编号：CT-{requestId?.padStart?.(6, '0') || requestId}</p>
          </div>

          {!contract ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Result
                status="info"
                title="暂无合同"
                subTitle="还没有为该订单创建合同，点击下方按钮创建合同"
                extra={
                  <Button type="primary" onClick={handleCreateContract} loading={signing}>
                    创建合同
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="contract-section">
                <h3 style={{ marginBottom: 16 }}>合同状态</h3>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 48 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 32, color: contract.owner_signed ? '#52c41a' : '#d9d9d9' }}>
                      {contract.owner_signed ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
                    </div>
                    <p style={{ marginTop: 8 }}>宠物主人</p>
                    <p style={{ color: '#666' }}>{contract.owner_name}</p>
                    <Tag color={contract.owner_signed ? 'green' : 'orange'}>
                      {contract.owner_signed ? '已签署' : '待签署'}
                    </Tag>
                  </div>
                  <div style={{ fontSize: 32, color: '#1890ff', alignSelf: 'center' }}>
                    ⇄
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 32, color: contract.foster_signed ? '#52c41a' : '#d9d9d9' }}>
                      {contract.foster_signed ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
                    </div>
                    <p style={{ marginTop: 8 }}>寄养家庭</p>
                    <p style={{ color: '#666' }}>{contract.foster_name}</p>
                    <Tag color={contract.foster_signed ? 'green' : 'orange'}>
                      {contract.foster_signed ? '已签署' : '待签署'}
                    </Tag>
                  </div>
                </div>
              </div>

              <div className="contract-section">
                <h3 style={{ marginBottom: 16 }}>合同条款</h3>
                <div className="contract-terms">
                  {contract.terms?.split('\n')?.map((term, index) => (
                    <p key={index} style={{ marginBottom: 8 }}>{term}</p>
                  )) || (
                    <>
                      <p>第一条 服务内容</p>
                      <p>寄养家庭同意为宠物主人的宠物提供寄养服务，包括日常喂养、遛弯、清洁等基本照料。</p>
                      <br />
                      <p>第二条 服务时间</p>
                      <p>具体寄养时间以双方确认的订单时间为准。</p>
                      <br />
                      <p>第三条 费用与押金</p>
                      <p>1. 宠物主人需按照约定支付寄养费用。</p>
                      <p>2. 宠物主人需支付押金作为保障，寄养服务结束且宠物状态良好后全额退还。</p>
                      <br />
                      <p>第四条 双方权利与义务</p>
                      <p>1. 宠物主人应如实告知宠物的健康状况、生活习性等信息。</p>
                      <p>2. 寄养家庭应妥善照顾宠物，每日上传宠物照片和视频。</p>
                      <p>3. 如遇紧急情况，寄养家庭应及时联系宠物主人或紧急联系人。</p>
                      <br />
                      <p>第五条 违约责任</p>
                      <p>任何一方违反合同约定，应承担相应的违约责任。</p>
                    </>
                  )}
                </div>
              </div>

              <div className="contract-section">
                <h3 style={{ marginBottom: 16 }}>押金信息</h3>
                <div className="deposit-info">
                  <div>
                    <p style={{ marginBottom: 4 }}>押金金额</p>
                    <p style={{ fontSize: 24, fontWeight: 'bold', color: '#fa8c16' }}>
                      ¥{contract.deposit_amount}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ marginBottom: 4 }}>状态</p>
                    <Tag color={contract.deposit?.status === 'held' ? 'orange' : 'green'}>
                      {contract.deposit?.status === 'held' ? '托管中' : '已退还'}
                    </Tag>
                  </div>
                </div>
                <p style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                  * 押金将在寄养服务完成、宠物状态确认良好后全额退还
                </p>
              </div>

              {contract.signed_at && (
                <div style={{ textAlign: 'center', color: '#999', marginTop: 24 }}>
                  合同签署时间：{new Date(contract.signed_at).toLocaleString()}
                </div>
              )}

              <Divider />

              {canSign() ? (
                <Button 
                  type="primary" 
                  size="large" 
                  block 
                  onClick={handleSign}
                  loading={signing}
                >
                  签署合同
                </Button>
              ) : contract.status === 'signed' ? (
                <Result
                  status="success"
                  title="合同已签署"
                  subTitle="双方均已签署合同，寄养服务可以开始"
                />
              ) : hasSigned() ? (
                <Result
                  status="info"
                  title="等待对方签署"
                  subTitle="您已签署合同，请等待对方完成签署"
                />
              ) : null}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

export default ContractPage;
