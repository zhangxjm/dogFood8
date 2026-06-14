<template>
  <div class="energy-analysis">
    <el-row :gutter="20">
      <el-col :span="8">
        <div class="stat-card">
          <div class="stat-icon"><i class="el-icon-s-data"></i></div>
          <div class="stat-label">总能耗(tce)</div>
          <div class="stat-value">{{ energyData.totalEnergyConsumption?.toFixed(2) }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card stat-card-green">
          <div class="stat-icon"><i class="el-icon-s-finance"></i></div>
          <div class="stat-label">总产量(m³)</div>
          <div class="stat-value">{{ energyData.totalProduction?.toFixed(2) }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="stat-card stat-card-orange">
          <div class="stat-icon"><i class="el-icon-s-goods"></i></div>
          <div class="stat-label">能效(%)</div>
          <div class="stat-value">{{ energyData.energyEfficiency?.toFixed(2) }}</div>
        </div>
      </el-col>
    </el-row>

    <div class="card-container" style="margin-top: 20px;">
      <h3 class="page-title">能耗分析</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <div ref="energyChart" class="chart-container" style="height: 350px;"></div>
        </el-col>
        <el-col :span="12">
          <div ref="efficiencyChart" class="chart-container" style="height: 350px;"></div>
        </el-col>
      </el-row>
    </div>

    <div class="card-container" style="margin-top: 20px;">
      <h3 class="page-title">优化建议</h3>
      <div v-for="(suggestion, index) in suggestions" :key="index" class="alarm-item warning" style="margin-bottom: 10px;">
        <i class="el-icon-tips" style="margin-right: 10px;"></i>
        {{ suggestion }}
      </div>
      <div v-if="suggestions.length === 0" style="text-align: center; color: #909399; padding: 20px;">
        暂无优化建议
      </div>
    </div>

    <div class="card-container" style="margin-top: 20px;">
      <h3 class="page-title">各油井能耗明细</h3>
      <el-table :data="energyList" border stripe style="width: 100%;">
        <el-table-column prop="wellNo" label="油井编号" width="120"></el-table-column>
        <el-table-column prop="powerConsumption" label="耗电量(kWh)" width="150">
          <template slot-scope="scope">
            {{ scope.row.powerConsumption?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="waterConsumption" label="耗水量(m³)" width="150">
          <template slot-scope="scope">
            {{ scope.row.waterConsumption?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="gasConsumption" label="耗气量(m³)" width="150">
          <template slot-scope="scope">
            {{ scope.row.gasConsumption?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="efficiency" label="能效(%)" width="120">
          <template slot-scope="scope">
            <span :class="scope.row.efficiency < 0.8 ? 'well-status-stopped' : 'well-status-running'">
              {{ (scope.row.efficiency * 100)?.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="recordTime" label="记录时间" width="180">
          <template slot-scope="scope">
            {{ $moment(scope.row.recordTime).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EnergyAnalysis',
  data() {
    return {
      energyData: {
        totalEnergyConsumption: 0,
        totalProduction: 0,
        energyEfficiency: 0
      },
      energyList: [],
      suggestions: [],
      energyChart: null,
      efficiencyChart: null,
      timer: null
    }
  },
  mounted() {
    this.loadEnergyData()
    this.loadEnergyList()
    this.timer = setInterval(() => {
      this.loadEnergyData()
    }, 30000)
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
    }
  },
  methods: {
    loadEnergyData() {
      this.$axios.get(this.$baseUrl + '/analysis/quick/energy').then(response => {
        if (response.data.code === 200) {
          this.energyData = response.data.data
          this.suggestions = response.data.data.optimizationSuggestions || []
          this.initEnergyChart(response.data.data.energyData || [])
          this.initEfficiencyChart(response.data.data.energyData || [])
        }
      })
    },
    loadEnergyList() {
      this.$axios.get(this.$baseUrl + '/analysis/energy/list', {
        params: { limit: 50 }
      }).then(response => {
        if (response.data.code === 200) {
          this.energyList = response.data.data
        }
      })
    },
    initEnergyChart(data) {
      if (!this.$refs.energyChart) return
      this.energyChart = this.$echarts.init(this.$refs.energyChart)
      const wellNos = data.map(item => item.wellNo)
      const power = data.map(item => item.powerConsumption?.toFixed(2))
      const water = data.map(item => item.waterConsumption?.toFixed(2))
      const gas = data.map(item => item.gasConsumption?.toFixed(2))
      
      const option = {
        title: { text: '各油井能耗分布', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { data: ['电耗', '水耗', '气耗'], bottom: 0 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: wellNos },
        yAxis: { type: 'value' },
        series: [
          { name: '电耗', type: 'bar', data: power, stack: 'total' },
          { name: '水耗', type: 'bar', data: water, stack: 'total' },
          { name: '气耗', type: 'bar', data: gas, stack: 'total' }
        ]
      }
      this.energyChart.setOption(option)
    },
    initEfficiencyChart(data) {
      if (!this.$refs.efficiencyChart) return
      this.efficiencyChart = this.$echarts.init(this.$refs.efficiencyChart)
      const wellNos = data.map(item => item.wellNo)
      const efficiencies = data.map(item => (item.efficiency * 100)?.toFixed(2))
      
      const option = {
        title: { text: '各油井能效对比', left: 'center' },
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: wellNos },
        yAxis: { type: 'value', name: '能效(%)', min: 0, max: 100 },
        series: [{
          name: '能效',
          type: 'bar',
          data: efficiencies,
          itemStyle: {
            color: function(params) {
              return params.data >= 80 ? '#67C23A' : '#E6A23C'
            }
          },
          markLine: {
            data: [{ yAxis: 80, name: '基准线', lineStyle: { color: '#f56c6c', type: 'dashed' } }]
          }
        }]
      }
      this.efficiencyChart.setOption(option)
    }
  }
}
</script>
