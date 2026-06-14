<template>
  <div class="well-monitor">
    <div class="card-container">
      <div class="search-bar">
        <el-input v-model="searchKeyword" placeholder="请输入油井编号或名称" style="width: 250px;" clearable>
          <el-button slot="append" icon="el-icon-search" @click="loadWellList"></el-button>
        </el-input>
        <el-button type="primary" style="margin-left: 10px;" @click="loadWellList">刷新</el-button>
      </div>
      
      <el-row :gutter="20">
        <el-col :span="8" v-for="well in wellList" :key="well.id" style="margin-top: 20px;">
          <div class="well-card" :class="{ 'well-card-stopped': well.status === 0 }">
            <div class="well-header">
              <span class="well-no">{{ well.wellNo }}</span>
              <span :class="well.status === 1 ? 'well-status-running' : 'well-status-stopped'">
                {{ well.status === 1 ? '运行中' : '已关停' }}
              </span>
            </div>
            <div class="well-name">{{ well.wellName }}</div>
            <div class="well-location"><i class="el-icon-location"></i> {{ well.location }}</div>
            <el-divider style="margin: 10px 0;"></el-divider>
            <div class="well-params">
              <div class="param-item">
                <span class="param-label">压力</span>
                <span class="param-value" :class="{ 'param-value-alarm': getLatestData(well.id)?.pressure > well.maxPressure }">
                  {{ getLatestData(well.id)?.pressure?.toFixed(2) || '--' }} MPa
                </span>
              </div>
              <div class="param-item">
                <span class="param-label">流量</span>
                <span class="param-value">
                  {{ getLatestData(well.id)?.flow?.toFixed(2) || '--' }} m³/h
                </span>
              </div>
              <div class="param-item">
                <span class="param-label">温度</span>
                <span class="param-value" :class="{ 'param-value-alarm': getLatestData(well.id)?.temperature > well.maxTemperature }">
                  {{ getLatestData(well.id)?.temperature?.toFixed(2) || '--' }} °C
                </span>
              </div>
            </div>
            <div class="well-actions" style="margin-top: 15px;">
              <el-button size="mini" type="primary" @click="viewDetail(well)">详情</el-button>
              <el-button size="mini" :type="well.status === 1 ? 'danger' : 'success'" @click="toggleWell(well)">
                {{ well.status === 1 ? '关井' : '开井' }}
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="page"
          :page-sizes="[10, 20, 50]"
          :page-size="size"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total">
        </el-pagination>
      </div>
    </div>

    <el-dialog :visible.sync="detailVisible" title="油井详情" width="700px">
      <div v-if="selectedWell">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="油井编号">{{ selectedWell.wellNo }}</el-descriptions-item>
          <el-descriptions-item label="油井名称">{{ selectedWell.wellName }}</el-descriptions-item>
          <el-descriptions-item label="位置">{{ selectedWell.location }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <span :class="selectedWell.status === 1 ? 'well-status-running' : 'well-status-stopped'">
              {{ selectedWell.status === 1 ? '运行中' : '已关停' }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="压力范围">{{ selectedWell.minPressure }} - {{ selectedWell.maxPressure }} MPa</el-descriptions-item>
          <el-descriptions-item label="流量范围">{{ selectedWell.minFlow }} - {{ selectedWell.maxFlow }} m³/h</el-descriptions-item>
          <el-descriptions-item label="温度范围">{{ selectedWell.minTemperature }} - {{ selectedWell.maxTemperature }} °C</el-descriptions-item>
        </el-descriptions>
        
        <div style="margin-top: 20px;">
          <h4>实时数据曲线</h4>
          <div ref="detailChart" class="chart-container" style="height: 250px;"></div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="detailVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'WellMonitor',
  data() {
    return {
      searchKeyword: '',
      wellList: [],
      latestData: [],
      page: 1,
      size: 12,
      total: 0,
      detailVisible: false,
      selectedWell: null,
      detailChart: null,
      timer: null
    }
  },
  mounted() {
    this.loadWellList()
    this.loadLatestData()
    this.timer = setInterval(() => {
      this.loadLatestData()
    }, 5000)
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
    }
  },
  methods: {
    loadWellList() {
      this.$axios.get(this.$baseUrl + '/data/well/page', {
        params: { page: this.page, size: this.size }
      }).then(response => {
        if (response.data.code === 200) {
          this.wellList = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    loadLatestData() {
      this.$axios.get(this.$baseUrl + '/data/production/latest', {
        params: { limit: 100 }
      }).then(response => {
        if (response.data.code === 200) {
          this.latestData = response.data.data
        }
      })
    },
    getLatestData(wellId) {
      return this.latestData.find(item => item.wellId === wellId)
    },
    handleSizeChange(val) {
      this.size = val
      this.loadWellList()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadWellList()
    },
    viewDetail(well) {
      this.selectedWell = well
      this.detailVisible = true
      this.$nextTick(() => {
        this.initDetailChart(well.id)
      })
    },
    toggleWell(well) {
      const action = well.status === 1 ? 0 : 1
      const confirmText = well.status === 1 ? '确定要关停该油井吗？' : '确定要开启该油井吗？'
      this.$confirm(confirmText, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$axios.post(this.$baseUrl + '/data/well/status', null, {
          params: { wellId: well.id, status: action }
        }).then(response => {
          if (response.data.code === 200) {
            this.$message.success('操作成功')
            this.loadWellList()
          } else {
            this.$message.error(response.data.message)
          }
        })
      }).catch(() => {})
    },
    initDetailChart(wellId) {
      if (!this.$refs.detailChart) return
      this.detailChart = this.$echarts.init(this.$refs.detailChart)
      
      const wellData = this.latestData.filter(item => item.wellId === wellId).slice(-20)
      const times = wellData.map(item => this.$moment(item.collectTime).format('HH:mm:ss'))
      const pressures = wellData.map(item => item.pressure?.toFixed(2))
      const flows = wellData.map(item => item.flow?.toFixed(2))
      const temperatures = wellData.map(item => item.temperature?.toFixed(2))
      
      const option = {
        tooltip: { trigger: 'axis' },
        legend: { data: ['压力(MPa)', '流量(m³/h)', '温度(°C)'] },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: times },
        yAxis: { type: 'value' },
        series: [
          { name: '压力(MPa)', type: 'line', data: pressures, smooth: true },
          { name: '流量(m³/h)', type: 'line', data: flows, smooth: true },
          { name: '温度(°C)', type: 'line', data: temperatures, smooth: true }
        ]
      }
      this.detailChart.setOption(option)
    }
  }
}
</script>

<style scoped>
.well-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s;
}

.well-card:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.15);
}

.well-card-stopped {
  background: #f5f7fa;
}

.well-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.well-no {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.well-name {
  font-size: 14px;
  color: #606266;
  margin: 5px 0;
}

.well-location {
  font-size: 12px;
  color: #909399;
}

.well-params {
  display: flex;
  justify-content: space-between;
}

.param-item {
  text-align: center;
}

.param-label {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 5px;
}

.param-value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.param-value-alarm {
  color: #f56c6c;
}

.search-bar {
  display: flex;
  align-items: center;
}
</style>
