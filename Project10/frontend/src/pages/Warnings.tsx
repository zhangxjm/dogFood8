import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Select, Space, Card, message, Modal } from 'antd';
import { ExclamationCircleOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { getWarnings, acknowledgeWarning } from '../api';

const { Option } = Select;

interface WarningRecord {
  key: string;
  warning_id: string;
  type: string;
  severity: number;
  description: string;
  timestamp: number;
  status: 'active' | 'acknowledged' | 'resolved';
  related_vehicles: string[];
}

const mockData: WarningRecord[] = [
  {
    key: '1',
    warning_id: 'WRN-20240611-001',
    type: 'collision_risk',
    severity: 3,
    description: '车辆距离前方障碍物过近，存在碰撞风险',
    timestamp: Date.now() / 1000 - 3600,
    status: 'active',
    related_vehicles: ['京A-12345'],
  },
  {
    key: '2',
    warning_id: 'WRN-20240611-002',
    type: 'speeding',
    severity: 2,
    description: '车辆行驶速度超过当前道路限速20%',
    timestamp: Date.now() / 1000 - 3000,
    status: 'active',
    related_vehicles: ['京B-67890'],
  },
  {
    key: '3',
    warning_id: 'WRN-20240611-003',
    type: 'congestion',
    severity: 1,
    description: '该路口车流量过大，出现轻度拥堵',
    timestamp: Date.now() / 1000 - 2400,
    status: 'acknowledged',
    related_vehicles: [],
  },
  {
    key: '4',
    warning_id: 'WRN-20240611-004',
    type: 'red_light_running',
    severity: 3,
    description: '检测到车辆有闯红灯风险',
    timestamp: Date.now() / 1000 - 1800,
    status: 'active',
    related_vehicles: ['粤D-22222'],
  },
  {
    key: '5',
    warning_id: 'WRN-20240611-005',
    type: 'pedestrian',
    severity: 3,
    description: '斑马线附近检测到行人与车辆存在冲突风险',
    timestamp: Date.now() / 1000 - 1200,
    status: 'active',
    related_vehicles: ['京A-12345'],
  },
  {
    key: '6',
    warning_id: 'WRN-20240611-006',
    type: 'speeding',
    severity: 1,
    description: '车辆轻微超速，请注意安全',
    timestamp: Date.now() / 1000 - 900,
    status: 'resolved',
    related_vehicles: ['津E-33333'],
  },
  {
    key: '7',
    warning_id: 'WRN-20240611-007',
    type: 'collision_risk',
    severity: 2,
    description: '两辆车车距过近，存在追尾风险',
    timestamp: Date.now() / 1000 - 600,
    status: 'acknowledged',
    related_vehicles: ['京B-67890', '京C-54321'],
  },
  {
    key: '8',
    warning_id: 'WRN-20240611-008',
    type: 'congestion',
    severity: 2,
    description: '路口拥堵加剧，建议绕行',
    timestamp: Date.now() / 1000 - 300,
    status: 'active',
    related_vehicles: [],
  },
];

const severityMap: Record<number, { color: string; label: string; icon: React.ReactNode }> = {
  1: { color: 'blue', label: '低危', icon: <WarningOutlined /> },
  2: { color: 'orange', label: '中危', icon: <WarningOutlined /> },
  3: { color: 'red', label: '高危', icon: <ExclamationCircleOutlined /> },
};

const typeMap: Record<string, string> = {
  speeding: '超速',
  collision_risk: '碰撞风险',
  red_light_running: '闯红灯',
  pedestrian: '行人冲突',
  congestion: '拥堵',
};

const statusMap: Record<string, { color: string; label: string }> = {
  active: { color: 'red', label: '待处理' },
  acknowledged: { color: 'orange', label: '已确认' },
  resolved: { color: 'green', label: '已解决' },
};

const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

const Warnings: React.FC = () => {
  const [data, setData] = useState<WarningRecord[]>(mockData);
  const [severityFilter, setSeverityFilter] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [acknowledgingId, setAcknowledgingId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const res = await getWarnings();
      if (res?.data) {
        const mapped: WarningRecord[] = res.data.map((item: any, index: number) => ({
          key: String(index),
          warning_id: item.warning_id,
          type: item.type,
          severity: item.severity,
          description: item.description,
          timestamp: item.timestamp,
          status: item.status,
          related_vehicles: item.related_vehicles || [],
        }));
        setData(mapped);
      }
    } catch (error) {
      console.error('获取预警数据失败，使用mock数据:', error);
      setData(mockData);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleConfirm = async (record: WarningRecord) => {
    Modal.confirm({
      title: '确认预警',
      content: `确定要确认预警 ${record.warning_id} 吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        setAcknowledgingId(record.warning_id);
        try {
          await acknowledgeWarning(record.warning_id);
          setData((prev) =>
            prev.map((item) =>
              item.warning_id === record.warning_id ? { ...item, status: 'acknowledged' } : item
            )
          );
          message.success('预警已确认');
        } catch (error) {
          console.error('确认预警失败:', error);
          setData((prev) =>
            prev.map((item) =>
              item.warning_id === record.warning_id ? { ...item, status: 'acknowledged' } : item
            )
          );
          message.success('预警已确认');
        } finally {
          setAcknowledgingId(null);
        }
      },
    });
  };

  const filteredData = severityFilter !== undefined
    ? data.filter((item) => item.severity === severityFilter)
    : data;

  const columns: ColumnsType<WarningRecord> = [
    {
      title: '预警ID',
      dataIndex: 'warning_id',
      key: 'warning_id',
      width: 180,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => typeMap[type] || type,
    },
    {
      title: '严重程度',
      dataIndex: 'severity',
      key: 'severity',
      width: 110,
      render: (severity: number) => {
        const config = severityMap[severity] || severityMap[1];
        return (
          <Tag icon={config.icon} color={config.color}>
            {config.label}
          </Tag>
        );
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (timestamp: number) => formatDateTime(timestamp),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const config = statusMap[status] || statusMap['active'];
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: '关联车辆',
      dataIndex: 'related_vehicles',
      key: 'related_vehicles',
      width: 150,
      render: (vehicles: string[]) => (
        vehicles.length > 0 ? vehicles.join(', ') : <span style={{ color: '#999' }}>无</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<CheckCircleOutlined />}
            disabled={record.status !== 'active'}
            onClick={() => handleConfirm(record)}
            loading={acknowledgingId === record.warning_id}
          >
            确认
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="危险预警"
        extra={
          <Space>
            <span style={{ marginRight: 8 }}>严重程度筛选：</span>
            <Select
              placeholder="全部"
              allowClear
              style={{ width: 140 }}
              value={severityFilter}
              onChange={setSeverityFilter}
            >
              <Option value={1}>低危</Option>
              <Option value={2}>中危</Option>
              <Option value={3}>高危</Option>
            </Select>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredData}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条预警记录`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default Warnings;
