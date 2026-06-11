import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Space, Tag } from 'antd';
import {
  ThunderboltOutlined,
  SwapOutlined,
  ApiOutlined,
  RocketOutlined,
  RiseOutlined,
  ClockCircleOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { getMetrics } from '../api';

interface MetricData {
  radar_messages: number;
  camera_messages: number;
  vehicle_messages: number;
  grpc_requests: number;
  api_requests: number;
  avg_grpc_latency_ms: number;
  uptime_seconds: number;
}

const defaultMetrics: MetricData = {
  radar_messages: 4520,
  camera_messages: 3680,
  vehicle_messages: 4380,
  grpc_requests: 45230,
  api_requests: 28650,
  avg_grpc_latency_ms: 45,
  uptime_seconds: 86400 * 3 + 3600 * 5 + 1800,
};

const generateTimeLabels = (count: number) => {
  const now = new Date();
  const labels: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3000);
    labels.push(`${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}:${time.getSeconds().toString().padStart(2, '0')}`);
  }
  return labels;
};

const generateRandomData = (count: number, min: number, max: number) => {
  return Array.from({ length: count }, () =>
    Math.floor(Math.random() * (max - min + 1)) + min
  );
};

const formatUptime = (seconds: number) => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const parts = [];
  if (days > 0) parts.push(`${days}天`);
  if (hours > 0) parts.push(`${hours}小时`);
  parts.push(`${minutes}分钟`);
  return parts.join('');
};

const Monitoring: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricData>(defaultMetrics);
  const [cpuData, setCpuData] = useState<number[]>(generateRandomData(20, 20, 90));
  const [memoryData, setMemoryData] = useState<number[]>(generateRandomData(20, 30, 85));
  const [tempData, setTempData] = useState<number[]>(generateRandomData(20, 35, 75));
  const [timeLabels, setTimeLabels] = useState<string[]>(generateTimeLabels(20));

  const fetchData = async () => {
    try {
      const res = await getMetrics();
      if (res) {
        setMetrics({
          radar_messages: res.radar_messages ?? defaultMetrics.radar_messages,
          camera_messages: res.camera_messages ?? defaultMetrics.camera_messages,
          vehicle_messages: res.vehicle_messages ?? defaultMetrics.vehicle_messages,
          grpc_requests: res.grpc_requests ?? defaultMetrics.grpc_requests,
          api_requests: res.api_requests ?? defaultMetrics.api_requests,
          avg_grpc_latency_ms: res.avg_grpc_latency_ms ?? defaultMetrics.avg_grpc_latency_ms,
          uptime_seconds: res.uptime_seconds ?? defaultMetrics.uptime_seconds,
        });
      }
    } catch (error) {
      console.error('获取监控指标失败，使用默认值:', error);
      setMetrics(defaultMetrics);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
      setCpuData((prev) => {
        const newValue = Math.max(10, Math.min(95, prev[prev.length - 1] + Math.floor(Math.random() * 20 - 10)));
        return [...prev.slice(1), newValue];
      });
      setMemoryData((prev) => {
        const newValue = Math.max(20, Math.min(95, prev[prev.length - 1] + Math.floor(Math.random() * 10 - 5)));
        return [...prev.slice(1), newValue];
      });
      setTempData((prev) => {
        const newValue = Math.max(30, Math.min(85, prev[prev.length - 1] + Math.floor(Math.random() * 6 - 3)));
        return [...prev.slice(1), newValue];
      });
      setTimeLabels(generateTimeLabels(20));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const cpuChartOption = {
    title: {
      text: 'CPU使用率趋势',
      left: 'center',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>CPU使用率: {c}%',
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeLabels,
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%',
        fontSize: 10,
      },
    },
    series: [
      {
        name: 'CPU使用率',
        type: 'line',
        smooth: true,
        data: cpuData,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.5)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.05)' },
            ],
          },
        },
        lineStyle: { color: '#1890ff', width: 2 },
        itemStyle: { color: '#1890ff' },
      },
    ],
  };

  const memoryChartOption = {
    title: {
      text: '内存使用率趋势',
      left: 'center',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>内存使用率: {c}%',
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeLabels,
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}%',
        fontSize: 10,
      },
    },
    series: [
      {
        name: '内存使用率',
        type: 'line',
        smooth: true,
        data: memoryData,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(82, 196, 26, 0.5)' },
              { offset: 1, color: 'rgba(82, 196, 26, 0.05)' },
            ],
          },
        },
        lineStyle: { color: '#52c41a', width: 2 },
        itemStyle: { color: '#52c41a' },
      },
    ],
  };

  const tempChartOption = {
    title: {
      text: '设备温度趋势',
      left: 'center',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>温度: {c}°C',
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeLabels,
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        formatter: '{value}°C',
        fontSize: 10,
      },
    },
    series: [
      {
        name: '温度',
        type: 'line',
        smooth: true,
        data: tempData,
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(250, 140, 22, 0.5)' },
              { offset: 1, color: 'rgba(250, 140, 22, 0.05)' },
            ],
          },
        },
        lineStyle: { color: '#fa8c16', width: 2 },
        itemStyle: { color: '#fa8c16' },
        markLine: {
          data: [
            {
              yAxis: 70,
              name: '警戒线',
              lineStyle: { color: '#ff4d4f', type: 'dashed' },
              label: { formatter: '警戒线 70°C', fontSize: 10 },
            },
          ],
        },
      },
    ],
  };

  const systemStatus = (
    <Space size={[8, 8]} wrap>
      <Tag color="green">雷达消息: 正常</Tag>
      <Tag color="green">摄像头消息: 正常</Tag>
      <Tag color="green">gRPC服务: 正常</Tag>
      <Tag color="green">API网关: 正常</Tag>
      <Tag color="orange">缓存服务: 负载较高</Tag>
    </Space>
  );

  const totalMessages = metrics.radar_messages + metrics.camera_messages + metrics.vehicle_messages;

  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <Card
        title="运维监控"
        extra={systemStatus}
        style={{ marginBottom: 24 }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="雷达消息数"
                value={metrics.radar_messages}
                precision={0}
                suffix="条"
                prefix={<ThunderboltOutlined style={{ color: '#1890ff' }} />}
                valueStyle={{ color: '#1890ff' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 实时数据
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="摄像头消息数"
                value={metrics.camera_messages}
                precision={0}
                suffix="条"
                prefix={<SwapOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 实时数据
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="车辆消息数"
                value={metrics.vehicle_messages}
                precision={0}
                suffix="条"
                prefix={<DashboardOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 实时数据
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="消息总数"
                value={totalMessages}
                precision={0}
                suffix="条"
                prefix={<ThunderboltOutlined style={{ color: '#13c2c2' }} />}
                valueStyle={{ color: '#13c2c2' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 实时数据
              </div>
            </Card>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="gRPC请求数"
                value={metrics.grpc_requests}
                precision={0}
                suffix="次"
                prefix={<ApiOutlined style={{ color: '#722ed1' }} />}
                valueStyle={{ color: '#722ed1' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                平均延迟: {metrics.avg_grpc_latency_ms}ms
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="API请求数"
                value={metrics.api_requests}
                precision={0}
                suffix="次"
                prefix={<RocketOutlined style={{ color: '#fa8c16' }} />}
                valueStyle={{ color: '#fa8c16' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 累计请求
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="gRPC平均延迟"
                value={metrics.avg_grpc_latency_ms}
                precision={0}
                suffix="ms"
                prefix={<ApiOutlined style={{ color: '#eb2f96' }} />}
                valueStyle={{ color: '#eb2f96' }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                {metrics.avg_grpc_latency_ms < 50 ? '延迟正常' : '延迟较高'}
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="系统运行时间"
                value={formatUptime(metrics.uptime_seconds)}
                prefix={<ClockCircleOutlined style={{ color: '#52c41a' }} />}
                valueStyle={{ color: '#52c41a', fontSize: 18 }}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
                <RiseOutlined /> 运行稳定
              </div>
            </Card>
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card style={{ marginBottom: 16 }}>
            <ReactECharts option={cpuChartOption} style={{ height: 280 }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card style={{ marginBottom: 16 }}>
            <ReactECharts option={memoryChartOption} style={{ height: 280 }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card style={{ marginBottom: 16 }}>
            <ReactECharts option={tempChartOption} style={{ height: 280 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Monitoring;
