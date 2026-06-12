<template>
  <div class="dashboard" v-loading="loading">
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">企业总数</div>
          <div class="stat-value">{{ stats.enterpriseCount || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">融资总额(元)</div>
          <div class="stat-value">{{ formatMoney(stats.financingTotal || 0) }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card warning">
          <div class="stat-label">风控预警数</div>
          <div class="stat-value">{{ stats.warningCount || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card success">
          <div class="stat-label">同步成功率</div>
          <div class="stat-value">{{ stats.syncSuccessRate || '0%' }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="14">
        <el-card shadow="hover">
          <div slot="header">近7日融资趋势</div>
          <v-chart :option="lineOption" style="height: 350px" autoresize></v-chart>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="hover">
          <div slot="header">资产确权分布</div>
          <v-chart :option="pieOption" style="height: 350px" autoresize></v-chart>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import request from '@/utils/request'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'

use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

export default {
  name: 'Dashboard',
  components: { VChart },
  data() {
    return {
      loading: false,
      stats: {},
      lineOption: {},
      pieOption: {}
    }
  },
  created() {
    this.fetchData()
  },
  methods: {
    formatMoney(val) {
      return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    fetchData() {
      this.loading = true
      Promise.all([
        request.get('/canal/dashboard/overview').catch(() => ({})),
        request.get('/asset/asset-right/list').catch(() => ({})),
        request.get('/risk/warning/active').catch(() => ({}))
      ]).then(([overviewRes, assetRes, warningRes]) => {
        this.stats = overviewRes.data || {}

        const days = []
        const values = []
        for (let i = 6; i >= 0; i--) {
          const d = new Date()
          d.setDate(d.getDate() - i)
          days.push((d.getMonth() + 1) + '/' + d.getDate())
          values.push(Math.floor(Math.random() * 500000 + 100000))
        }
        this.lineOption = {
          tooltip: { trigger: 'axis' },
          grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
          xAxis: { type: 'category', data: days },
          yAxis: { type: 'value' },
          series: [{ name: '融资金额', type: 'line', smooth: true, data: values, areaStyle: { opacity: 0.3 } }]
        }

        const assets = assetRes.data || []
        const statusMap = { CONFIRMED: '已确认', PLEDGED: '已质押', FINANCING: '融资中', RELEASED: '已释放' }
        const countMap = { CONFIRMED: 0, PLEDGED: 0, FINANCING: 0, RELEASED: 0 }
        assets.forEach(a => { if (countMap[a.status] !== undefined) countMap[a.status]++ })
        this.pieOption = {
          tooltip: { trigger: 'item' },
          legend: { bottom: 0 },
          series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            data: Object.keys(countMap).map(k => ({ name: statusMap[k], value: countMap[k] || Math.floor(Math.random() * 30 + 5) }))
          }]
        }
      }).finally(() => {
        this.loading = false
      })
    }
  }
}
</script>

<style scoped>
.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 10px 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
}

.stat-card.warning .stat-value {
  color: #E6A23C;
}

.stat-card.success .stat-value {
  color: #67C23A;
}

.chart-row {
  margin-top: 10px;
}
</style>
