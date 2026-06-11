import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, List, Tag, theme } from 'antd';
import {
  DesktopOutlined,
  WarningOutlined,
  CarOutlined,
  ThunderboltOutlined,
  AlertOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getDashboardStats, getWarnings, getTrafficFlow } from '../api';

const { useToken } = theme;

interface DashboardData {
  online_devices: number;
  warning_devices: number;
  offline_devices: number;
  total_devices: number;
  total_vehicles: number;
  average_speed: number;
  active_warnings: number;
  total_warnings: number;
  intersections: number;
  messages_per_sec: number;
  data_rate_mbps: number;
}

interface WarningData {
  warning_id: string;
  type: string;
  severity: number;
  description: string;
  timestamp: number;
  status: string;
  latitude: number;
  longitude: number;
}

const warningTypeMap: Record<string, string> = {
  speeding: '超速预警',
  collision_risk: '碰撞风险',
  red_light_running: '闯红灯预警',
  pedestrian: '行人冲突',
  congestion: '拥堵预警',
  abnormal_vehicle: '异常行驶',
};

const Dashboard: React.FC = () => {
  const { token } = useToken();
  const [stats, setStats] = useState<DashboardData>({
    online_devices: 6,
    warning_devices: 1,
    offline_devices: 0,
    total_devices: 7,
    total_vehicles: 153,
    average_speed: 35.5,
    active_warnings: 2,
    total_warnings: 5,
    intersections: 4,
    messages_per_sec: 180,
    data_rate_mbps: 10.2,
  });
  const [warnings, setWarnings] = useState<WarningData[]>([]);
  const [trafficData, setTrafficData] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const s: any = await getDashboardStats();
      if (s) setStats(s);
    } catch (e) {}

    try {
      const w: any = await getWarnings();
      if (w && w.data) setWarnings(w.data.slice(0, 6));
    } catch (e) {}

    try {
      const t: any = await getTrafficFlow();
      if (t && t.data) setTrafficData(t.data);
    } catch (e) {}
  };

  useEffect(() => {
    fetchData();
    const timer = setInterval(fetchData, 5000);
    return () => clearInterval(timer);
  }, []);

  const hours = trafficData.length > 0
    ? trafficData.map((d: any) => d.hour)
    : ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

  const vehicleCounts = trafficData.length > 0
    ? trafficData.map((d: any) => d.vehicles)
    : [80, 60, 50, 120, 580, 820, 650, 700, 850, 920, 680, 350];

  const avgSpeeds = trafficData.length > 0
    ? trafficData.map((d: any) => d.avg_speed?.toFixed(1) || 30)
    : [45, 48, 50, 42, 28, 22, 30, 28, 25, 22, 32, 40];

  const trafficFlowOption = {
    title: {
      text: '交通流量趋势（24小时）',
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 600 },
    },
    tooltip: { trigger: 'axis' },
    legend: { data: ['车辆数', '平均车速(km/h)'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '15%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: hours },
    yAxis: [
      { type: 'value', name: '车辆数' },
      { type: 'value', name: '车速(km/h)', min: 0, max: 70 },
    ],
    series: [
      {
        name: '车辆数',
        type: 'line',
        smooth: true,
        data: vehicleCounts,
        areaStyle: { opacity: 0.3 },
        itemStyle: { color: '#1677ff' },
      },
      {
        name: '平均车速(km/h)',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: avgSpeeds,
        itemStyle: { color: '#52c41a' },
      },
    ],
  };

  const deviceStatusOption = {
    title: {
      text: '设备状态分布',
      left: 'center',
      textStyle: { fontSize: 16, fontWeight: 600 },
    },
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
    legend: { orient: 'horizontal', bottom: 0 },
    series: [
      {
        name: '设备状态',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 18, fontWeight: 'bold' } },
        labelLine: { show: false },
        data: [
          { value: stats.online_devices, name: '在线', itemStyle: { color: '#52c41a' } },
          { value: stats.warning_devices, name: '告警', itemStyle: { color: '#faad14' } },
          { value: stats.offline_devices, name: '离线', itemStyle: { color: '#bfbfbf' } },
        ],
      },
    ],
  };

  const displayWarnings = warnings.length > 0
    ? warnings
    : [
        { warning_id: '1', type: 'speeding', severity: 2, description: '检测到车辆超速行驶（限速60，实际85km/h）', timestamp: Date.now() / 1000 - 300, status: 'active', latitude: 39.9, longitude: 116.4 },
        { warning_id: '2', type: 'collision_risk', severity: 3, description: '检测到两车存在碰撞风险，距离过近', timestamp: Date.now() / 1000 - 600, status: 'active', latitude: 39.9, longitude: 116.4 },
        { warning_id: '3', type: 'red_light_running', severity: 2, description: '检测到车辆疑似闯红灯', timestamp: Date.now() / 1000 - 900, status: 'acknowledged', latitude: 39.9, longitude: 116.4 },
      ];

  const getSeverityTag = (severity: number) => {
    if (severity >= 3) return <Tag color="red">高危</Tag>;
    if (severity >= 2) return <Tag color="orange">中危</Tag>;
    return <Tag color="blue">低危</Tag>;
  };

  const getStatusTag = (status: string) => {
    const map: Record<string, { color: string; text: string }> = {
      active: { color: 'red', text: '待处理' },
      acknowledged: { color: 'gold', text: '已确认' },
      resolved: { color: 'green', text: '已解决' },
    };
    const item = map[status] || { color: 'default', text: status };
    return <Tag color={item.color}>{item.text}</Tag>;
  };

  const formatTime = (ts: number) => {
    return new Date(ts * 1000).toLocaleString('zh-CN');
  };

  const cardContentStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  };

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="在线设备"
                value={stats.online_devices}
                valueStyle={{ color: token.colorSuccess }}
                prefix={<DesktopOutlined />}
                suffix={`/ ${stats.total_devices}`}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="告警设备"
                value={stats.warning_devices}
                valueStyle={{ color: token.colorWarning }}
                prefix={<WarningOutlined />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="实时车辆"
                value={stats.total_vehicles}
                prefix={<CarOutlined />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="平均车速"
                value={stats.average_speed}
                precision={1}
                suffix="km/h"
                prefix={<ThunderboltOutlined />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="活跃预警"
                value={stats.active_warnings}
                valueStyle={{ color: token.colorError }}
                prefix={<AlertOutlined />}
              />
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={4}>
          <Card>
            <div style={cardContentStyle}>
              <Statistic
                title="管控路口"
                value={stats.intersections}
                prefix={<EnvironmentOutlined />}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card>
            <ReactECharts
              option={trafficFlowOption}
              style={{ height: 400 }}
              notMerge={true}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card>
            <ReactECharts
              option={deviceStatusOption}
              style={{ height: 400 }}
              notMerge={true}
            />
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="最近预警列表">
            <List
              itemLayout="horizontal"
              dataSource={displayWarnings}
              renderItem={(item: any) => (
                <List.Item
                  actions={[
                    getStatusTag(item.status),
                    <span key="time" style={{ color: '#999' }}>
                      {formatTime(item.timestamp)}
                    </span>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <span>
                        {getSeverityTag(item.severity)}
                        <span style={{ marginLeft: 8 }}>
                          {warningTypeMap[item.type] || item.type}
                        </span>
                      </span>
                    }
                    description={item.description}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
