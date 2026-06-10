<template>
  <div class="dashboard">
    <div class="stat-cards">
      <el-row :gutter="20">
        <el-col :span="6" v-for="sat in satellites" :key="sat.id">
          <el-card class="satellite-card" shadow="hover">
            <div class="card-header">
              <div class="sat-info">
                <span class="sat-id">{{ sat.id }}</span>
                <span class="sat-name">{{ sat.name }}</span>
              </div>
              <el-tag :type="sat.status === 'normal' ? 'success' : 'warning'" size="medium">
                {{ sat.statusText }}
              </el-tag>
            </div>
            <div class="card-body">
              <div class="info-item">
                <span class="label">轨道类型：</span>
                <span class="value">{{ sat.orbitType }}</span>
              </div>
              <div class="info-item">
                <span class="label">轨道高度：</span>
                <span class="value">{{ sat.altitude }} km</span>
              </div>
              <div class="progress-item">
                <span class="label">蓄电池电量：</span>
                <el-progress :percentage="sat.battery" :status="sat.battery > 80 ? 'success' : sat.battery > 60 ? '' : 'exception'"></el-progress>
              </div>
              <div class="info-item">
                <span class="label">舱内温度：</span>
                <span class="value" :class="{ 'temp-warning': sat.temperature > 25 }">{{ sat.temperature }}°C</span>
              </div>
            </div>
            <div class="card-footer">
              <span class="update-time">更新时间：{{ sat.lastUpdate }}</span>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="alert-section">
      <el-card shadow="never">
        <div slot="header" class="card-title">
          <i class="el-icon-bell"></i>
          <span>实时告警统计</span>
        </div>
        <el-table :data="alerts" style="width: 100%" size="small">
          <el-table-column prop="satelliteName" label="卫星名称" width="120"></el-table-column>
          <el-table-column prop="level" label="级别" width="100">
            <template slot-scope="scope">
              <el-tag :type="getAlertTagType(scope.row.level)" size="small">{{ scope.row.level }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="告警类型" width="120"></el-table-column>
          <el-table-column prop="description" label="描述"></el-table-column>
          <el-table-column prop="time" label="时间" width="170"></el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag :type="scope.row.status === '已处理' ? 'success' : scope.row.status === '处理中' ? 'warning' : 'danger'" size="small">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <div class="charts-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="never">
            <div slot="header" class="card-title">
              <i class="el-icon-data-analysis"></i>
              <span>故障级别分布</span>
            </div>
            <div ref="faultPieChart" class="chart"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <div slot="header" class="card-title">
              <i class="el-icon-s-data"></i>
              <span>近7日数据量统计 (GB)</span>
            </div>
            <div ref="dataVolumeChart" class="chart"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'Dashboard',
  data() {
    return {
      satellites: [],
      alerts: [],
      faultPieChart: null,
      dataVolumeChart: null
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      try {
        this.satellites = await api.getSatellites()
        this.alerts = await api.getAlerts()
        this.initFaultPieChart()
        this.initDataVolumeChart()
      } catch (e) {
        console.error(e)
      }
    },
    getAlertTagType(level) {
      const map = { '严重': 'danger', '警告': 'warning', '一般': 'info', '轻微': 'success' }
      return map[level] || 'info'
    },
    async initFaultPieChart() {
      const data = await api.getFaultLevelStats()
      this.$nextTick(() => {
        this.faultPieChart = this.$echarts.init(this.$refs.faultPieChart)
        this.faultPieChart.setOption({
          tooltip: { trigger: 'item', formatter: '{b}: {c}起 ({d}%)' },
          legend: { orient: 'vertical', left: 'left' },
          color: ['#f56c6c', '#e6a23c', '#409EFF', '#67c23a'],
          series: [{
            name: '故障级别',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: { show: true, formatter: '{b}\n{d}%' },
            emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
            data: data
          }]
        })
        window.addEventListener('resize', () => this.faultPieChart.resize())
      })
    },
    async initDataVolumeChart() {
      const data = await api.getDataVolume()
      this.$nextTick(() => {
        this.dataVolumeChart = this.$echarts.init(this.$refs.dataVolumeChart)
        this.dataVolumeChart.setOption({
          tooltip: { trigger: 'axis' },
          grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
          xAxis: { type: 'category', data: data.dates },
          yAxis: { type: 'value', name: '数据量(GB)' },
          series: [{
            name: '数据量',
            type: 'bar',
            barWidth: '50%',
            data: data.volumes,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: '#409EFF' },
                  { offset: 1, color: '#79bbff' }
                ]
              }
            }
          }]
        })
        window.addEventListener('resize', () => this.dataVolumeChart.resize())
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard {
  .stat-cards {
    margin-bottom: 20px;
  }

  .satellite-card {
    border-radius: 8px;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .sat-info {
        .sat-id {
          display: inline-block;
          background-color: #ecf5ff;
          color: #409EFF;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          margin-right: 8px;
        }
        .sat-name {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
        }
      }
    }

    .card-body {
      padding: 4px 0;

      .info-item, .progress-item {
        margin-bottom: 8px;
        display: flex;
        align-items: center;

        .label {
          color: #909399;
          font-size: 13px;
          width: 90px;
        }

        .value {
          color: #303133;
          font-size: 14px;
        }

        .temp-warning {
          color: #f56c6c;
          font-weight: 600;
        }

        .el-progress {
          flex: 1;
        }
      }
    }

    .card-footer {
      border-top: 1px solid #ebeef5;
      padding-top: 8px;
      margin-top: 8px;

      .update-time {
        color: #909399;
        font-size: 12px;
      }
    }
  }

  .alert-section {
    margin-bottom: 20px;
  }

  .charts-section {
    .chart {
      width: 100%;
      height: 300px;
    }
  }

  .card-title {
    display: flex;
    align-items: center;
    font-weight: 600;
    color: #303133;

    i {
      margin-right: 8px;
      color: #409EFF;
    }
  }
}
</style>
