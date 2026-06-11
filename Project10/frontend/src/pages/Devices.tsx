import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Select,
  Modal,
  Descriptions,
  Tag,
  Progress,
  message,
  Typography,
  Card,
  Row,
  Col,
} from 'antd';
import {
  ReloadOutlined,
  SearchOutlined,
  EnvironmentOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getDevices, restartDevice, type Device } from '../api';

const { Title } = Typography;
const { Option } = Select;

const deviceTypeMap: Record<string, string> = {
  radar: '雷达',
  camera: '摄像头',
  trafficlight: '信号灯',
  rsu: '路侧通信单元',
};

const statusConfig = {
  online: { color: 'success', text: '在线', icon: <CheckCircleOutlined /> },
  offline: { color: 'default', text: '离线', icon: <CloseCircleOutlined /> },
  warning: { color: 'warning', text: '告警', icon: <WarningOutlined /> },
};

const Devices: React.FC = () => {
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [deviceList, setDeviceList] = useState<Device[]>([]);
  const [detailModal, setDetailModal] = useState<{ visible: boolean; device: Device | null }>({
    visible: false,
    device: null,
  });
  const [restartLoading, setRestartLoading] = useState(false);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const res: any = await getDevices({ type: typeFilter, status: statusFilter });
      if (res && res.data) {
        setDeviceList(res.data);
      }
    } catch (e) {
      message.error('获取设备列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
    const timer = setInterval(fetchDevices, 8000);
    return () => clearInterval(timer);
  }, [typeFilter, statusFilter]);

  const handleViewDetail = (device: Device) => {
    setDetailModal({ visible: true, device });
  };

  const handleRestart = async () => {
    if (!detailModal.device) return;
    setRestartLoading(true);
    try {
      await restartDevice(detailModal.device.id);
      message.success(`设备 ${detailModal.device.name} 重启指令已发送`);
      setDetailModal({ visible: false, device: null });
    } catch (e) {
      message.error('重启指令发送失败');
    } finally {
      setRestartLoading(false);
    }
  };

  const getTemperatureColor = (temp: number) => {
    if (temp >= 70) return '#ff4d4f';
    if (temp >= 55) return '#faad14';
    return '#52c41a';
  };

  const formatTime = (ts: number) => {
    if (!ts) return '-';
    return new Date(ts * 1000).toLocaleString('zh-CN');
  };

  const columns: ColumnsType<Device> = [
    {
      title: '设备ID',
      dataIndex: 'id',
      key: 'id',
      width: 140,
    },
    {
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      render: (text: string, record) => (
        <a onClick={() => handleViewDetail(record)}>{text}</a>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 130,
      render: (t: string) => deviceTypeMap[t] || t,
      filters: [
        { text: '雷达', value: 'radar' },
        { text: '摄像头', value: 'camera' },
        { text: '信号灯', value: 'trafficlight' },
        { text: '路侧通信单元', value: 'rsu' },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: 'online' | 'offline' | 'warning') => {
        const cfg = statusConfig[status] || statusConfig.offline;
        return (
          <Tag color={cfg.color} icon={cfg.icon}>
            {cfg.text}
          </Tag>
        );
      },
    },
    {
      title: 'CPU使用率',
      dataIndex: 'cpu_usage',
      key: 'cpu_usage',
      width: 140,
      render: (value: number) =>
        value > 0 ? <Progress percent={Math.round(value)} size="small" /> : <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: '内存使用率',
      dataIndex: 'memory_usage',
      key: 'memory_usage',
      width: 140,
      render: (value: number) =>
        value > 0 ? <Progress percent={Math.round(value)} size="small" /> : <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: '温度(℃)',
      dataIndex: 'temperature',
      key: 'temperature',
      width: 100,
      render: (value: number) =>
        value > 0 ? (
          <span style={{ color: getTemperatureColor(value), fontWeight: 600 }}>{value.toFixed(1)}℃</span>
        ) : (
          <span style={{ color: '#999' }}>-</span>
        ),
    },
    {
      title: '安装位置',
      dataIndex: 'location',
      key: 'location',
      width: 180,
      render: (text: string) => (
        <span>
          <EnvironmentOutlined style={{ marginRight: 6, color: '#1677ff' }} />
          {text}
        </span>
      ),
    },
    {
      title: '最后心跳',
      dataIndex: 'last_seen',
      key: 'last_seen',
      width: 170,
      render: (ts: number) => formatTime(ts),
    },
  ];

  const totalDevices = deviceList.length;
  const onlineCount = deviceList.filter((d) => d.status === 'online').length;
  const warningCount = deviceList.filter((d) => d.status === 'warning').length;
  const offlineCount = deviceList.filter((d) => d.status === 'offline').length;

  return (
    <div>
      <Card bordered={false}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Title level={4} style={{ margin: 0 }}>
              <ThunderboltOutlined style={{ color: '#1677ff', marginRight: 8 }} />
              路侧设备管理
            </Title>
            <Button icon={<ReloadOutlined />} onClick={fetchDevices} loading={loading}>
              刷新
            </Button>
          </div>

          <Card size="small" variant="outlined" style={{ background: '#fafafa' }}>
            <Space wrap size="middle">
              <span style={{ fontWeight: 500 }}>筛选条件：</span>
              <span>设备类型：</span>
              <Select
                placeholder="全部类型"
                allowClear
                style={{ width: 160 }}
                value={typeFilter}
                onChange={setTypeFilter}
              >
                <Option value="radar">雷达</Option>
                <Option value="camera">摄像头</Option>
                <Option value="trafficlight">信号灯</Option>
                <Option value="rsu">路侧通信单元</Option>
              </Select>
              <span>设备状态：</span>
              <Select
                placeholder="全部状态"
                allowClear
                style={{ width: 160 }}
                value={statusFilter}
                onChange={setStatusFilter}
              >
                <Option value="online">在线</Option>
                <Option value="offline">离线</Option>
                <Option value="warning">告警</Option>
              </Select>
              <Button type="primary" icon={<SearchOutlined />} onClick={fetchDevices}>
                查询
              </Button>
            </Space>
          </Card>

          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Card size="small">
                <div style={{ color: '#666', fontSize: 13 }}>设备总数</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: '#1677ff' }}>{totalDevices}</div>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card size="small">
                <div style={{ color: '#666', fontSize: 13 }}>在线设备</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: '#52c41a' }}>{onlineCount}</div>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card size="small">
                <div style={{ color: '#666', fontSize: 13 }}>告警设备</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: '#faad14' }}>{warningCount}</div>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card size="small">
                <div style={{ color: '#666', fontSize: 13 }}>离线设备</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: '#999' }}>{offlineCount}</div>
              </Card>
            </Col>
          </Row>

          <Table
            columns={columns}
            dataSource={deviceList}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1300 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 台设备`,
            }}
          />
        </Space>
      </Card>

      <Modal
        title={
          <Space>
            <ThunderboltOutlined style={{ color: '#1677ff' }} />
            设备详情 - {detailModal.device?.name}
          </Space>
        }
        open={detailModal.visible}
        onCancel={() => setDetailModal({ visible: false, device: null })}
        width={720}
        footer={[
          <Button key="close" onClick={() => setDetailModal({ visible: false, device: null })}>
            关闭
          </Button>,
          <Button
            key="restart"
            type="primary"
            danger
            icon={<ReloadOutlined />}
            loading={restartLoading}
            onClick={handleRestart}
            disabled={detailModal.device?.status === 'offline'}
          >
            重启设备
          </Button>,
        ]}
      >
        {detailModal.device && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="设备ID">{detailModal.device.id}</Descriptions.Item>
              <Descriptions.Item label="设备名称">{detailModal.device.name}</Descriptions.Item>
              <Descriptions.Item label="设备类型">
                {deviceTypeMap[detailModal.device.type] || detailModal.device.type}
              </Descriptions.Item>
              <Descriptions.Item label="设备状态">
                <Tag
                  color={statusConfig[detailModal.device.status].color}
                  icon={statusConfig[detailModal.device.status].icon}
                >
                  {statusConfig[detailModal.device.status].text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="纬度">{detailModal.device.latitude?.toFixed(6)}</Descriptions.Item>
              <Descriptions.Item label="经度">{detailModal.device.longitude?.toFixed(6)}</Descriptions.Item>
              <Descriptions.Item label="最后心跳">
                {formatTime(detailModal.device.last_seen)}
              </Descriptions.Item>
              <Descriptions.Item label="安装位置" span={2}>
                <EnvironmentOutlined style={{ color: '#1677ff', marginRight: 6 }} />
                {detailModal.device.location}
              </Descriptions.Item>
            </Descriptions>

            <Card title="运行指标" size="small" variant="outlined">
              <Row gutter={24}>
                <Col span={8}>
                  <div style={{ marginBottom: 6 }}>CPU使用率</div>
                  <Progress
                    percent={Math.round(detailModal.device.cpu_usage)}
                    status={detailModal.device.cpu_usage > 80 ? 'exception' : detailModal.device.cpu_usage > 60 ? 'active' : 'normal'}
                  />
                </Col>
                <Col span={8}>
                  <div style={{ marginBottom: 6 }}>内存使用率</div>
                  <Progress
                    percent={Math.round(detailModal.device.memory_usage)}
                    status={detailModal.device.memory_usage > 85 ? 'exception' : detailModal.device.memory_usage > 70 ? 'active' : 'normal'}
                  />
                </Col>
                <Col span={8}>
                  <div style={{ marginBottom: 6 }}>设备温度</div>
                  <Progress
                    percent={Math.round(detailModal.device.temperature)}
                    strokeColor={getTemperatureColor(detailModal.device.temperature)}
                    format={(percent) => `${percent}℃`}
                  />
                </Col>
              </Row>
            </Card>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default Devices;
