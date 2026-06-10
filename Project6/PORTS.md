# 云原生边缘计算网关管理系统 - 端口列表

## 系统服务端口

| 端口号 | 协议 | 服务名称 | 说明 | 访问方式 |
|--------|------|----------|------|----------|
| 8080 | TCP | HTTP API / Web UI | 主服务端口，提供REST API和Web管理界面 | 外部可访问 |
| 2379 | TCP | ETCD Client | ETCD客户端通信端口，用于服务注册发现和配置中心 | 内部/外部 |
| 2380 | TCP | ETCD Peer | ETCD节点间通信端口（集群模式） | 内部使用 |
| 9090 | TCP | Metrics | Prometheus指标监控端口（可选） | 内部/外部 |

## Docker 端口映射

当使用 Docker Compose 部署时，端口映射如下：

| 容器端口 | 宿主机端口 | 服务 |
|----------|------------|------|
| 8080 | 8080 | Edge Gateway Server |
| 2379 | 2379 | ETCD |
| 2380 | 2380 | ETCD Peer |

## API 端点说明

### 主服务 (端口 8080)

- `GET /` - Web管理界面首页
- `GET /api/v1/dashboard` - 仪表盘统计数据
- `GET/POST /api/v1/nodes` - 边缘节点列表/创建
- `GET/PUT/DELETE /api/v1/nodes/:id` - 节点详情/更新/删除
- `POST /api/v1/nodes/:id/deploy` - 向节点部署应用
- `POST /api/v1/nodes/:id/heartbeat` - 节点心跳上报
- `GET/POST /api/v1/devices` - 终端设备列表/创建
- `GET/PUT/DELETE /api/v1/devices/:id` - 设备详情/更新/删除
- `GET/POST /api/v1/deployments` - 部署列表/创建
- `GET/DELETE /api/v1/deployments/:id` - 部署详情/删除
- `GET/POST /api/v1/clusters` - 集群列表/创建
- `GET/PUT/DELETE /api/v1/clusters/:id` - 集群详情/更新/删除
- `GET /api/v1/alerts` - 告警列表
- `POST /api/v1/alerts/:id/resolve` - 解决告警
- `DELETE /api/v1/alerts/:id` - 删除告警
- `GET /api/v1/cache` - 数据缓存列表
- `POST /api/v1/cache/sync` - 同步缓存数据
- `POST /api/v1/cache/data` - 上传数据
- `GET /api/v1/metrics` - 性能指标数据
- `POST /api/v1/scheduler/schedule` - 智能算力调度

## 安全建议

1. 生产环境中，建议仅对外开放 8080 端口，其他端口限制内部访问
2. ETCD 端口建议配置认证和TLS加密
3. Web UI 建议配置反向代理并启用HTTPS
4. 考虑使用防火墙规则限制API访问来源IP
