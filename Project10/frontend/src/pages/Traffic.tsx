import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Tag,
  Typography,
  Space,
  Statistic,
  Button,
  Badge,
  Divider,
} from 'antd';
import {
  CarOutlined,
  ThunderboltOutlined,
  DashboardOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import type { ColumnsType } from 'antd/es/table';
import { getIntersections, getRecentVehicles, getTrafficFlow } from '../api';

const { Title, Text } = Typography;

interface IntersectionItem {
  id: string;
  name: string;
  total_vehicles: number;
  average_speed: number;
  congestion_level: number;
  traffic_light: string;
  remaining_time: number;
}

interface VehicleItem {
  id: string;
  plate: string;
  type: string;
  speed: number;
  status: string;
  intersection: string;
  last_seen: number;
}

interface TrafficFlowItem {
  hour: string;
  vehicles: number;
  avg_speed: number;
}

const mockIntersections: IntersectionItem[] = [
  {
    id: 'INT-001',
    name: '中山路与人民路交叉口',
    total_vehicles: 156,
    average_speed: 42,
    congestion_level: 0,
    traffic_light: 'green',
    remaining_time: 28,
  },
  {
    id: 'INT-002',
    name: '解放路与建设路交叉口',
    total_vehicles: 289,
    average_speed: 22,
    congestion_level: 2,
    traffic_light: 'red',
    remaining_time: 45,
  },
  {
    id: 'INT-003',
    name: '长江路与黄河路交叉口',
    total_vehicles: 98,
    average_speed: 55,
    congestion_level: 0,
    traffic_light: 'green',
    remaining_time: 15,
  },
  {
    id: 'INT-004',
    name: '和平路与文化路交叉口',
    total_vehicles: 215,
    average_speed: 15,
    congestion_level: 3,
    traffic_light: 'yellow',
    remaining_time: 3,
  },
  {
    id: 'INT-005',
    name: '人民路与解放路交叉口',
    total_vehicles: 178,
    average_speed: 35,
    congestion_level: 1,
    traffic_light: 'green',
    remaining_time: 32,
  },
  {
    id: 'INT-006',
    name: '建设路与长江路交叉口',
    total_vehicles: 132,
    average_speed: 48,
    congestion_level: 0,
    traffic_light: 'red',
    remaining_time: 52,
  },
];

const mockVehicles: VehicleItem[] = [
  { id: 'V001', plate: '京A12345', type: '小型轿车', speed: 45, status: '正常', intersection: '中山路与人民路交叉口', last_seen: Date.now() / 1000 - 18 },
  { id: 'V002', plate: '京B67890', type: '公交车', speed: 28, status: '正常', intersection: '解放路与建设路交叉口', last_seen: Date.now() / 1000 - 21 },
  { id: 'V003', plate: '京C54321', type: '货车', speed: 38, status: '正常', intersection: '长江路与黄河路交叉口', last_seen: Date.now() / 1000 - 24 },
  { id: 'V004', plate: '京D98765', type: '出租车', speed: 52, status: '超速', intersection: '和平路与文化路交叉口', last_seen: Date.now() / 1000 - 26 },
  { id: 'V005', plate: '京E13579', type: '小型轿车', speed: 18, status: '正常', intersection: '人民路与解放路交叉口', last_seen: Date.now() / 1000 - 28 },
  { id: 'V006', plate: '京F24680', type: 'SUV', speed: 42, status: '正常', intersection: '建设路与长江路交叉口', last_seen: Date.now() / 1000 - 31 },
  { id: 'V007', plate: '京G11223', type: '电动车', speed: 25, status: '正常', intersection: '中山路与人民路交叉口', last_seen: Date.now() / 1000 - 33 },
  { id: 'V008', plate: '京H33445', type: '小型轿车', speed: 35, status: '正常', intersection: '解放路与建设路交叉口', last_seen: Date.now() / 1000 - 36 },
];

const mockTrafficFlow: TrafficFlowItem[] = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i.toString().padStart(2, '0')}:00`,
  vehicles: [32, 28, 20, 15, 12, 18, 45, 98, 186, 210, 178, 165, 142, 158, 172, 189, 220, 268, 245, 198, 156, 112, 78, 48][i],
  avg_speed: [55, 58, 60, 62, 63, 58, 45, 28, 18, 15, 22, 25, 28, 26, 24, 22, 18, 15, 18, 25, 35, 45, 52, 55][i],
}));

const congestionConfig = [
  { color: '#52c41a', text: '畅通', bgColor: '#f6ffed', borderColor: '#b7eb8f' },
  { color: '#1890ff', text: '缓行', bgColor: '#e6f7ff', borderColor: '#91d5ff' },
  { color: '#faad14', text: '拥堵', bgColor: '#fffbe6', borderColor: '#ffe58f' },
  { color: '#ff4d4f', text: '严重拥堵', bgColor: '#fff1f0', borderColor: '#ffa39e' },
];

const trafficLightMap: Record<string, { color: string; text: string }> = {
  red: { color: 'red', text: '红灯' },
  yellow: { color: 'gold', text: '黄灯' },
  green: { color: 'green', text: '绿灯' },
};

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000);
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
};

const Traffic: React.FC = () => {
  const [selectedIntersection, setSelectedIntersection] = useState<string>('INT-001');
  const [intersections, setIntersections] = useState<IntersectionItem[]>(mockIntersections);
  const [vehicles, setVehicles] = useState<VehicleItem[]>(mockVehicles);
  const [trafficFlow, setTrafficFlow] = useState<TrafficFlowItem[]>(mockTrafficFlow);

  const fetchData = async () => {
    try {
      const [intersectionRes, vehicleRes, flowRes] = await Promise.all([
        getIntersections(),
        getRecentVehicles(),
        getTrafficFlow(),
      ]);
      if (intersectionRes?.data) setIntersections(intersectionRes.data);
      if (vehicleRes?.data) setVehicles(vehicleRes.data);
      if (flowRes?.data) setTrafficFlow(flowRes.data);
    } catch (error) {
      console.error('获取交通数据失败，使用mock数据:', error);
      setIntersections(mockIntersections);
      setVehicles(mockVehicles);
      setTrafficFlow(mockTrafficFlow);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 6000);
    return () => clearInterval(interval);
  }, []);

  const getTrafficChartOption = () => {
    const hours = trafficFlow.map((item) => item.hour);
    const todayData = trafficFlow.map((item) => item.vehicles);
    const yesterdayData = todayData.map((v) => Math.round(v * (0.9 + Math.random() * 0.1)));

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e8e8e8',
        borderWidth: 1,
        textStyle: { color: '#333' },
        formatter: (params: any[]) => {
          let result = `<div style="font-weight:600;margin-bottom:8px">${params[0].axisValue}</div>`;
          params.forEach((item) => {
            result += `<div style="display:flex;align-items:center;justify-content:space-between;min-width:160px;margin:4px 0">
              <span style="display:flex;align-items:center">
                <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${item.color};margin-right:8px"></span>
                ${item.seriesName}
              </span>
              <span style="font-weight:600;margin-left:20px">${item.value} 辆</span>
            </div>`;
          });
          return result;
        },
      },
      legend: {
        data: ['今日流量', '昨日流量'],
        top: 0,
        right: 20,
      },
      grid: {
        left: 50,
        right: 30,
        top: 50,
        bottom: 40,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: hours,
        axisLine: { lineStyle: { color: '#e8e8e8' } },
        axisLabel: { color: '#666', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: '车辆数',
        nameTextStyle: { color: '#999', fontSize: 12 },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
        axisLabel: { color: '#666' },
      },
      series: [
        {
          name: '今日流量',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: todayData,
          lineStyle: { color: '#1890ff', width: 3 },
          itemStyle: { color: '#1890ff', borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
                { offset: 1, color: 'rgba(24, 144, 255, 0.02)' },
              ],
            },
          },
        },
        {
          name: '昨日流量',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: yesterdayData,
          lineStyle: { color: '#d9d9d9', width: 2, type: 'dashed' },
          itemStyle: { color: '#d9d9d9', borderColor: '#fff', borderWidth: 2 },
        },
      ],
    };
  };

  const vehicleColumns: ColumnsType<VehicleItem> = [
    {
      title: '车牌号',
      dataIndex: 'plate',
      key: 'plate',
      width: 120,
      render: (text: string) => <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{text}</span>,
    },
    {
      title: '车辆类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: '当前速度',
      dataIndex: 'speed',
      key: 'speed',
      width: 100,
      render: (value: number) => (
        <span style={{ fontWeight: 600, color: value > 50 ? '#ff4d4f' : value > 30 ? '#52c41a' : '#faad14' }}>
          {value} km/h
        </span>
      ),
      sorter: (a, b) => a.speed - b.speed,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (text: string) => (
        <Tag color={text === '正常' ? 'green' : 'red'}>{text}</Tag>
      ),
    },
    {
      title: '所属路口',
      dataIndex: 'intersection',
      key: 'intersection',
      width: 200,
      render: (text: string) => (
        <span>
          <EnvironmentOutlined style={{ color: '#1890ff', marginRight: 4 }} />
          {text}
        </span>
      ),
    },
    {
      title: '通过时间',
      dataIndex: 'last_seen',
      key: 'last_seen',
      width: 100,
      render: (timestamp: number) => (
        <span style={{ color: '#666' }}>
          <ClockCircleOutlined style={{ marginRight: 4 }} />
          {formatTime(timestamp)}
        </span>
      ),
    },
  ];

  const totalVehicles = intersections.reduce((sum, item) => sum + item.total_vehicles, 0);
  const avgSpeedTotal = Math.round(intersections.reduce((sum, item) => sum + item.average_speed, 0) / intersections.length);
  const smoothCount = intersections.filter((i) => i.congestion_level === 0).length;
  const congestionCount = intersections.filter((i) => i.congestion_level >= 2).length;

  return (
    <div style={{ padding: 24 }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>
            <CarOutlined style={{ color: '#1890ff', marginRight: 8 }} />
            路口交通分析
          </Title>
          <Space>
            <Badge status="processing" text="实时数据" />
            <Button icon={<ReloadOutlined />} onClick={fetchData}>刷新</Button>
          </Space>
        </div>

        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic
                title={<span style={{ color: '#666' }}>实时车辆总数</span>}
                value={totalVehicles}
                suffix="辆"
                prefix={<CarOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title={<span style={{ color: '#666' }}>平均车速</span>}
                value={avgSpeedTotal}
                suffix="km/h"
                prefix={<DashboardOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title={<span style={{ color: '#666' }}>畅通路口</span>}
                value={smoothCount}
                suffix="个"
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title={<span style={{ color: '#666' }}>拥堵路口</span>}
                value={congestionCount}
                suffix="个"
                prefix={<WarningOutlined style={{ color: '#ff4d4f' }} />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>

        <Card title="路口状态列表" variant="outlined">
          <Row gutter={[16, 16]}>
            {intersections.map((item) => {
              const cfg = congestionConfig[Math.min(item.congestion_level, 3)];
              const lightCfg = trafficLightMap[item.traffic_light] || { color: 'default', text: item.traffic_light };
              const isSelected = selectedIntersection === item.id;
              return (
                <Col span={8} key={item.id}>
                  <Card
                    hoverable
                    onClick={() => setSelectedIntersection(item.id)}
                    style={{
                      borderColor: isSelected ? '#1890ff' : cfg.borderColor,
                      borderWidth: isSelected ? 2 : 1,
                      background: isSelected ? '#e6f7ff' : cfg.bgColor,
                      cursor: 'pointer',
                    }}
                    bodyStyle={{ padding: 16 }}
                  >
                    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 15, fontWeight: 600, color: '#262626', marginBottom: 4 }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: 12, color: '#999' }}>
                            <EnvironmentOutlined style={{ marginRight: 4 }} />
                            路口ID: {item.id}
                          </div>
                        </div>
                        <Tag color={cfg.color} style={{ margin: 0 }}>
                          {cfg.text}
                        </Tag>
                      </div>

                      <Divider style={{ margin: '8px 0' }} />

                      <Row gutter={8}>
                        <Col span={8}>
                          <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>车辆数</div>
                          <div style={{ fontSize: 20, fontWeight: 600, color: '#262626' }}>
                            {item.total_vehicles}
                            <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 2 }}>辆</span>
                          </div>
                        </Col>
                        <Col span={8}>
                          <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>平均速度</div>
                          <div style={{ fontSize: 20, fontWeight: 600, color: '#262626' }}>
                            {item.average_speed}
                            <span style={{ fontSize: 12, color: '#999', fontWeight: 400, marginLeft: 2 }}>km/h</span>
                          </div>
                        </Col>
                        <Col span={8}>
                          <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>信号灯倒计时</div>
                          <div style={{ fontSize: 16, fontWeight: 600 }}>
                            <ClockCircleOutlined style={{ color: lightCfg.color === 'red' ? '#ff4d4f' : lightCfg.color === 'green' ? '#52c41a' : '#faad14' }} />
                            <span style={{ marginLeft: 4 }}>{item.remaining_time}s</span>
                          </div>
                        </Col>
                      </Row>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>信号灯状态：</Text>
                        <Tag color={lightCfg.color} style={{ margin: 0 }}>
                          {lightCfg.text}
                        </Tag>
                      </div>
                    </Space>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </Card>

        <Row gutter={16}>
          <Col span={24}>
            <Card
              title={
                <Space>
                  <span>24小时交通流量对比</span>
                  <Tag color="blue">
                    {intersections.find((i) => i.id === selectedIntersection)?.name || '全部路口'}
                  </Tag>
                </Space>
              }
              variant="outlined"
            >
              <ReactECharts option={getTrafficChartOption()} style={{ height: 320 }} />
            </Card>
          </Col>
        </Row>

        <Card
          title={
            <Space>
              <CarOutlined style={{ color: '#1890ff' }} />
              <span>实时车辆列表</span>
              <Badge status="processing" text={`${vehicles.length} 辆`} />
            </Space>
          }
          variant="outlined"
          extra={<Button size="small" icon={<ReloadOutlined />} onClick={fetchData}>刷新列表</Button>}
        >
          <Table
            columns={vehicleColumns}
            dataSource={vehicles}
            rowKey="id"
            pagination={{
              pageSize: 8,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>
      </Space>
    </div>
  );
};

export default Traffic;
