# Satellite Monitor System Ports

## Middleware Services (Docker Compose)

| Port | Service | Description |
|------|---------|-------------|
| 8848 | nacos | Nacos Service Registration and Configuration Center |
| 8091 | seata-server | Seata Distributed Transaction Coordinator |
| 9876 | rocketmq-namesrv | RocketMQ Name Server |
| 10911 | rocketmq-broker | RocketMQ Broker (Main Port) |
| 10909 | rocketmq-broker | RocketMQ Broker (VIP Port) |
| 8858 | sentinel-dashboard | Sentinel Flow Control Dashboard |

## Backend Microservices

| Port | Service Name | Module | Description |
|------|--------------|--------|-------------|
| 9000 | gateway-service | satellite-monitor-gateway | API Gateway Service (Routing, Rate Limiting, CORS) |
| 9001 | collection-service | satellite-monitor-collection | Telemetry Data Collection Service |
| 9002 | processor-service | satellite-monitor-processor | Telemetry Data Parsing and Processing Service |
| 9003 | diagnosis-service | satellite-monitor-diagnosis | Satellite Fault Diagnosis Service |
| 9004 | command-service | satellite-monitor-command | Satellite Command Dispatch Service |
| 9005 | trace-service | satellite-monitor-trace | Data Traceability Service |

## Frontend

| Port | Module | Description |
|------|--------|-------------|
| 8080 | satellite-monitor-frontend | Web Frontend UI (Vue.js) |

## Sentinel Transport Ports (Internal)

| Port | Service | Description |
|------|---------|-------------|
| 8719 | collection-service | Sentinel Heartbeat Port |
| 8720 | processor-service | Sentinel Heartbeat Port |
| 8721 | diagnosis-service | Sentinel Heartbeat Port |
| 8722 | command-service | Sentinel Heartbeat Port |
| 8723 | trace-service | Sentinel Heartbeat Port |

## Access URLs

- Frontend: http://localhost:8080
- Gateway API: http://localhost:9000
- Nacos Console: http://localhost:8848/nacos (default username: nacos, password: nacos)
- Sentinel Dashboard: http://localhost:8858 (default username: sentinel, password: sentinel)
