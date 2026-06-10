# 卫星监控系统前端

基于 Vue 2 + Element UI 构建的卫星监控单页应用。

## 技术栈

- **框架：Vue 2.6
- **UI组件库：Element UI 2.15
- **路由：Vue Router 3
- **HTTP请求：Axios 0.27
- **图表库：ECharts 5

## 功能模块

- **首页仪表板**：卫星状态展示、实时告警统计、故障级别饼图、数据量柱状图
- **卫星实时监控**：姿态数据折线图、轨道参数雷达图、载荷状态图表
- **故障诊断**：故障列表、按级别筛选、故障详情、处理操作
- **指令中心**：指令下发表单、指令历史列表、执行状态展示
- **数据溯源**：按卫星/时间查询、全链路数据展示、CSV导出
- **测控站管理**：测控站列表、新增、编辑、删除

## 项目结构

```
satellite-monitor-frontend/
├── public/
│   └── index.html          # HTML入口模板
├── src/
│   ├── api/
│   │   └── api.js        # Axios封装及Mock数据
│   ├── components/
│   │   ├── Sidebar.vue    # 侧边栏导航
│   │   └── Header.vue   # 顶部标题栏
│   ├── router/
│   │   └── index.js      # 路由配置
│   ├── views/
│   │   ├── Dashboard.vue         # 首页仪表板
│   │   ├── SatelliteMonitor.vue # 卫星实时监控
│   │   ├── FaultDiagnosis.vue  # 故障诊断
│   │   ├── CommandCenter.vue   # 指令中心
│   │   ├── DataTrace.vue     # 数据溯源
│   │   └── StationManage.vue # 测控站管理
│   ├── App.vue           # 根组件
│   └── main.js         # 入口文件
├── package.json
├── vue.config.js
└── README.md
```

## 模拟卫星数据

系统内置 3 颗模拟卫星：

| 卫星编号 | 卫星名称 | 轨道类型 |
|---------|---------|---------|
| SAT001 | 东方红五号 | 地球同步轨道 |
| SAT002 | 北斗三号G3 | 中地球轨道 |
| SAT003 | 高分七号 | 太阳同步轨道 |

## 环境要求

- Node.js >= 12.0 及以上版本
- npm 或 yarn

## 安装依赖

```bash
# 进入项目目录
cd satellite-monitor-frontend

# 安装依赖
npm install

# 或使用 yarn
yarn install
```

## 启动开发服务器

```bash
npm run serve
```

启动后访问：http://localhost:8080

## 构建生产版本

```bash
npm run build
```

## 后端接口配置

后端 API 基础地址：`http://localhost:9000`

配置文件位置：`src/api/api.js

- 当后端接口不可用时，系统自动使用内置 Mock 数据兜底展示。

## 端口配置

默认端口：8080

如需修改端口，请编辑 `vue.config.js` 文件中的 `devServer.port` 配置项。
