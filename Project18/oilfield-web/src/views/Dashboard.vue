<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-icon"><i class="el-icon-s-platform"></i></div>
          <div class="stat-label">油井总数</div>
          <div class="stat-value">{{ overview.totalWells }}</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card stat-card-green">
          <div class="stat-icon"><i class="el-icon-circle-check"></i></div>
          <div class="stat-label">运行中</div>
          <div class="stat-value">{{ overview.runningWells }}</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card stat-card-orange">
          <div class="stat-icon"><i class="el-icon-video-pause"></i></div>
          <div class="stat-label">已关停</div>
          <div class="stat-value">{{ overview.stoppedWells }}</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card stat-card-red">
          <div class="stat-icon"><i class="el-icon-bell"></i></div>
          <div class="stat-label">待处理报警</div>
          <div class="stat-value">{{ overview.pendingAlarms }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <div class="card-container">
          <h3 class="page-title">实时生产数据</h3>
          <div ref="productionChart" class="chart-container" style="height: 350px;"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="card-container">
          <h3 class="page-title">最新报警</h3>
          <div v-for="alarm in latestAlarms" :key="alarm.id"
               :class="['alarm-item', alarm.alarmLevel]">
            <div style="font-weight: bold;">{{ alarm.wellNo }} - {{ alarm.alarmContent }}</div>
            <div style="font-size: 12px; color: #909399; margin-top: 5px;">
              {{ $moment(alarm.alarmTime).format('YYYY-MM-DD HH:mm:ss') }}
            </div>
          </div>
          <div v-if="latestAlarms.length === 0" style="text-align: center; color: #909399; padding: 20px;">
            暂无报警信息
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <div class="card-container">
          <h3 class="page-title">产量趋势</h3>
          <div ref="trendChart" class="chart-container" style="height: 300px;"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="card-container">
          <h3 class="page-title">油井产量排名</h3>
          <div ref="rankingChart" class="chart-container" style="height: 300px;"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      overview: {
        totalWells: 0,
        runningWells: 0,
        stoppedWells: 0,
        pendingAlarms: 0
      },
      latestAlarms: [],
      productionChart: null,
      trendChart: null,
      rankingChart: null,
      timer: null
    }
  },
  mounted() {
    this.loadOverview()
    this.loadAlarms()
    this.loadTrendData()
    this.loadRankingData()
    this.initProductionChart()
    this.timer = setInterval(() => {
      this.loadOverview()
      this.loadLatestData()
    }, 5000)
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
    }
  },
  methods: {
    loadOverview() {
      this.$axios.get(this.$baseUrl + '/data/overview').then(response => {
        if (response.data.code === 200) {
          this.overview = response.data.data
        }
      })
    },
    loadAlarms() {
      this.$axios.get(this.$baseUrl + '/data/alarm/page', {
        params: { status: 0, page: 1, size: 5 }
      }).then(response => {
        if (response.data.code === 200) {
          this.latestAlarms = response.data.data.records
        }
      })
    },
    loadLatestData() {
      this.$axios.get(this.$baseUrl + '/data/production/latest', {
        params: { limit: 20 }
      }).then(response => {
        if (response.data.code === 200) {
          this.updateProductionChart(response.data.data)
        }
      })
    },
    loadTrendData() {
      const endTime = new Date()
      const startTime = new Date()
      startTime.setDate(startTime.getDate() - 7)
      this.$axios.get(this.$baseUrl + '/analysis/production/trend', {
        params: {
          startTime: this.$moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
          endTime: this.$moment(endTime).format('YYYY-MM-DD HH:mm:ss')
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.initTrendChart(response.data.data)
        }
      })
    },
    loadRankingData() {
      const endTime = new Date()
      const startTime = new Date()
      startTime.setDate(startTime.getDate() - 7)
      this.$axios.get(this.$baseUrl + '/analysis/production/ranking', {
        params: {
          startTime: this.$moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
          endTime: this.$moment(endTime).format('YYYY-MM-DD HH:mm:ss')
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.initRankingChart(response.data.data)
        }
      })
    },
    initProductionChart() {
      this.productionChart = this.$echarts.init(this.$refs.productionChart)
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { data: ['压力(MPa)', '流量(m³/h)', '温度(°C)'] },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: [] },
        yAxis: { type: 'value' },
        series: [
          { name: '压力(MPa)', type: 'line', data: [], smooth: true },
          { name: '流量(m³/h)', type: 'line', data: [], smooth: true },
          { name: '温度(°C)', type: 'line', data: [], smooth: true }
        ]
      }
      this.productionChart.setOption(option)
    },
    updateProductionChart(data) {
      const wellData = {}
      data.forEach(item => {
        if (!wellData[item.wellNo]) {
          wellData[item.wellNo] = []
        }
        wellData[item.wellNo].push(item)
      })
      const firstWell = Object.keys(wellData)[0]
      const wellItems = wellData[firstWell] || []
      const times = wellItems.map(item => this.$moment(item.collectTime).format('HH:mm:ss'))
      const pressures = wellItems.map(item => item.pressure?.toFixed(2))
      const flows = wellItems.map(item => item.flow?.toFixed(2))
      const temperatures = wellItems.map(item => item.temperature?.toFixed(2))
      
      this.productionChart.setOption({
        xAxis: { data: times },
        series: [
          { data: pressures },
          { data: flows },
          { data: temperatures }
        ]
      })
    },
    initTrendChart(data) {
      this.trendChart = this.$echarts.init(this.$refs.trendChart)
      const dates = data.data?.map(item => item.date) || []
      const productions = data.data?.map(item => parseFloat(item.total_production).toFixed(2)) || []
      const option = {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: dates },
        yAxis: { type: 'value', name: '产量(m³)' },
        series: [{
          name: '产量',
          type: 'bar',
          data: productions,
          itemStyle: { color: '#409EFF' }
        }]
      }
      this.trendChart.setOption(option)
    },
    initRankingChart(data) {
      this.rankingChart = this.$echarts.init(this.$refs.rankingChart)
      const wellNos = data.map(item => item.well_no).reverse()
      const productions = data.map(item => parseFloat(item.total_production).toFixed(2)).reverse()
      const option = {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'value', name: '产量(m³)' },
        yAxis: { type: 'category', data: wellNos },
        series: [{
          name: '产量',
          type: 'bar',
          data: productions,
          itemStyle: { color: '#67C23A' }
        }]
      }
      this.rankingChart.setOption(option)
    }
  }
}
</script>

<style scoped>
.dashboard {
  min-height: 100%;
}
</style>
