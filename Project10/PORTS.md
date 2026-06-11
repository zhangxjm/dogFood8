# 系统端口列表

## 服务端口说明

| 端口号 | 协议 | 服务名称 | 说明 | 访问地址 |
|--------|------|----------|------|----------|
| 3000   | TCP  | 前端Web平台 | 车路协同管控平台用户界面 | http://localhost:3000 |
| 8080   | TCP  | 后端REST API | Go后端服务HTTP接口 | http://localhost:8080 |
| 50051  | TCP  | gRPC服务端 | 低延迟车路数据交互服务 | localhost:50051 |
| 9091   | TCP  | 后端Metrics | Prometheus指标采集端点 | http://localhost:9091/metrics |
| 1883   | TCP  | MQTT Broker | EMQX MQTT消息服务 | tcp://localhost:1883 |
| 8083   | TCP  | MQTT WS | EMQX WebSocket端口 | ws://localhost:8083/mqtt |
| 8084   | TCP  | MQTT WSS | EMQX WebSocket TLS端口 | wss://localhost:8084/mqtt |
| 8883   | TCP  | MQTT SSL | EMQX MQTT TLS端口 | ssl://localhost:8883 |
| 18083  | TCP  | EMQX Dashboard | MQTT管理控制台 | http://localhost:18083 |
| 8086   | TCP  | InfluxDB | 时序数据库服务 | http://localhost:8086 |
| 9090   | TCP  | Prometheus | 监控指标存储与查询 | http://localhost:9090 |
| 3001   | TCP  | Grafana | 数据可视化面板 | http://localhost:3001 |

## 默认账号密码

| 服务 | 用户名 | 密码 |
|------|--------|------|
| Grafana | admin | V2X@Admin2024 |
| InfluxDB | admin | V2X@Admin2024 |
| EMQX | admin | public |

## MQTT主题说明

| 主题 | 说明 | QoS |
|------|------|-----|
| v2x/radar/{device_id} | 路侧雷达数据上报 | 1 |
| v2x/camera/{device_id} | 摄像头检测数据上报 | 1 |
| v2x/trafficlight/{device_id} | 信号灯状态数据上报 | 1 |
| v2x/vehicle/{vehicle_id} | 车辆行驶数据上报 | 1 |
| v2x/device/heartbeat | 设备心跳状态上报 | 1 |
| v2x/warning/push | 危险预警推送 | 1 |

## gRPC服务接口

| 方法名 | 说明 |
|--------|------|
| SendRadarData | 上报雷达检测数据 |
| SendCameraData | 上报摄像头检测数据 |
| SendTrafficLightData | 上报信号灯状态数据 |
| SendVehicleData | 上报车辆行驶数据 |
| GetTrafficStatus | 查询路口交通状态 |
| GetDangerWarnings | 获取危险预警列表 |
| StreamRealTimeData | 实时数据流式推送 |
| ControlTrafficLight | 远程控制信号灯 |
