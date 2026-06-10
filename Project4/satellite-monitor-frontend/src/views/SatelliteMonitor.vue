<template>
  <div class="satellite-monitor">
    <el-card shadow="never" class="selector-card">
      <div class="selector">
        <span class="label">选择卫星：</span>
        <el-select v-model="selectedSatelliteId" placeholder="请选择卫星" style="width: 240px" @change="onSatelliteChange">
          <el-option v-for="sat in satellites" :key="sat.id" :label="sat.name + ' (' + sat.id + ')'" :value="sat.id"></el-option>
        </el-select>
        <el-button type="primary" icon="el-icon-refresh" @click="refreshData" style="margin-left: 16px;">刷新数据</el-button>
        <span class="current-time">当前时间：{{ currentTime }}</span>
      </div>
    </el-card>

    <el-card v-if="selectedSatellite" shadow="never" class="info-card" style="margin-top: 20px;">
      <div slot="header" class="card-title">
        <i class="el-icon-s-platform"></i>
        <span>{{ selectedSatellite.name }} - 基本信息</span>
        <el-tag :type="selectedSatellite.status === 'normal' ? 'success' : 'warning'" style="margin-left: 12px;">
          {{ selectedSatellite.statusText }}
        </el-tag>
      </div>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="info-item">
            <span class="label">卫星编号：</span>
            <span class="value">{{ selectedSatellite.id }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="info-item">
            <span class="label">轨道类型：</span>
            <span class="value">{{ selectedSatellite.orbitType }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="info-item">
            <span class="label">轨道高度：</span>
            <span class="value">{{ selectedSatellite.altitude }} km</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="info-item">
            <span class="label">最后更新：</span>
            <span class="value">{{ selectedSatellite.lastUpdate }}</span>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="never">
          <div slot="header" class="card-title">
            <i class="el-icon-position"></i>
            <span>姿态数据 (°)</span>
          </div>
          <div ref="attitudeChart" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <div slot="header" class="card-title">
            <i class="el-icon-location-outline"></i>
            <span>轨道参数雷达图</span>
          </div>
          <div ref="orbitChart" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" style="margin-top: 20px;">
      <div slot="header" class="card-title">
        <i class="el-icon-cpu"></i>
        <span>载荷状态 (%)</span>
      </div>
      <div ref="payloadChart" class="chart"></div>
    </el-card>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'SatelliteMonitor',
  data() {
    return {
      satellites: [],
      selectedSatelliteId: 'SAT001',
      selectedSatellite: null,
      attitudeChart: null,
      orbitChart: null,
      payloadChart: null,
      currentTime: '',
      timer: null
    }
  },
  mounted() {
    this.loadData()
    this.timer = setInterval(() => {
      this.currentTime = new Date().toLocaleString()
    }, 1000)
    this.currentTime = new Date().toLocaleString()
  },
  beforeDestroy() {
    if (this.timer) clearInterval(this.timer)
    if (this.attitudeChart) this.attitudeChart.dispose()
    if (this.orbitChart) this.orbitChart.dispose()
    if (this.payloadChart) this.payloadChart.dispose()
  },
  methods: {
    async loadData() {
      this.satellites = await api.getSatellites()
      this.selectedSatellite = this.satellites.find(s => s.id === this.selectedSatelliteId)
      this.initCharts()
    },
    async onSatelliteChange() {
      this.selectedSatellite = this.satellites.find(s => s.id === this.selectedSatelliteId)
      this.refreshCharts()
    },
    async refreshData() {
      await this.refreshCharts()
      this.$message.success('数据刷新成功')
    },
    async initCharts() {
      await this.initAttitudeChart()
      await this.initOrbitChart()
      await this.initPayloadChart()
      window.addEventListener('resize', this.handleResize)
    },
    handleResize() {
      if (this.attitudeChart) this.attitudeChart.resize()
      if (this.orbitChart) this.orbitChart.resize()
      if (this.payloadChart) this.payloadChart.resize()
    },
    async refreshCharts() {
      await this.initAttitudeChart()
      await this.initOrbitChart()
      await this.initPayloadChart()
    },
    async initAttitudeChart() {
      const data = await api.getAttitudeData()
      this.$nextTick(() => {
        if (!this.attitudeChart) {
          this.attitudeChart = this.$echarts.init(this.$refs.attitudeChart)
        }
        this.attitudeChart.setOption({
          tooltip: { trigger: 'axis' },
          legend: { data: ['滚动角', '俯仰角', '偏航角'], bottom: 0 },
          grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
          xAxis: { type: 'category', boundaryGap: false, data: data.time },
          yAxis: { type: 'value', name: '角度(°)' },
          series: [
            { name: '滚动角', type: 'line', smooth: true, data: data.roll, itemStyle: { color: '#409EFF' } },
            { name: '俯仰角', type: 'line', smooth: true, data: data.pitch, itemStyle: { color: '#67c23a' } },
            { name: '偏航角', type: 'line', smooth: true, data: data.yaw, itemStyle: { color: '#e6a23c' } }
          ]
        })
      })
    },
    async initOrbitChart() {
      const data = await api.getOrbitData()
      this.$nextTick(() => {
        if (!this.orbitChart) {
          this.orbitChart = this.$echarts.init(this.$refs.orbitChart)
        }
        const normalizedValues = data.values.map((v, i) => Number(((v / data.maxValues[i]) * 100).toFixed(2)))
        this.orbitChart.setOption({
          tooltip: { trigger: 'item' },
          radar: {
            indicator: data.indicators.map((name, i) => ({ name, max: 100 })),
            radius: '65%'
          },
          series: [{
            type: 'radar',
            data: [{
              value: normalizedValues,
              name: this.selectedSatellite?.name || '当前卫星',
              areaStyle: { opacity: 0.3, color: '#409EFF' },
              lineStyle: { color: '#409EFF' },
              itemStyle: { color: '#409EFF' }
            }]
          }]
        })
      })
    },
    async initPayloadChart() {
      const data = await api.getPayloadStatus()
      this.$nextTick(() => {
        if (!this.payloadChart) {
          this.payloadChart = this.$echarts.init(this.$refs.payloadChart)
        }
        this.payloadChart.setOption({
          tooltip: { trigger: 'axis' },
          legend: { data: ['光学相机', '通信载荷', '遥测传感器'], bottom: 0 },
          grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
          xAxis: { type: 'category', boundaryGap: false, data: data.time },
          yAxis: { type: 'value', name: '健康度(%)', min: 50, max: 100 },
          series: [
            { name: '光学相机', type: 'line', smooth: true, data: data.camera, itemStyle: { color: '#f56c6c' } },
            { name: '通信载荷', type: 'line', smooth: true, data: data.communication, itemStyle: { color: '#67c23a' } },
            { name: '遥测传感器', type: 'line', smooth: true, data: data.sensor, itemStyle: { color: '#409EFF' } }
          ]
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.satellite-monitor {
  .selector-card {
    .selector {
      display: flex;
      align-items: center;
      flex-wrap: wrap;

      .label {
        color: #606266;
        font-weight: 500;
      }

      .current-time {
        margin-left: auto;
        color: #909399;
      }
    }
  }

  .info-card {
    .info-item {
      padding: 8px 0;

      .label {
        color: #909399;
        font-size: 13px;
      }

      .value {
        color: #303133;
        font-size: 14px;
        font-weight: 500;
      }
    }
  }

  .charts-row {
    margin-top: 20px;
  }

  .chart {
    width: 100%;
    height: 320px;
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
