<template>
  <div class="analysis-report">
    <div class="card-container">
      <h3 class="page-title">生产报表</h3>
      <div class="search-bar">
        <el-select v-model="reportType" placeholder="报表类型" clearable style="width: 150px; margin-right: 10px;">
          <el-option label="日报" value="daily"></el-option>
          <el-option label="周报" value="weekly"></el-option>
          <el-option label="月报" value="monthly"></el-option>
        </el-select>
        <el-date-picker v-model="startDate" type="date" placeholder="开始日期"
                        value-format="yyyy-MM-dd" style="width: 150px; margin-right: 10px;">
        </el-date-picker>
        <el-date-picker v-model="endDate" type="date" placeholder="结束日期"
                        value-format="yyyy-MM-dd" style="width: 150px; margin-right: 10px;">
        </el-date-picker>
        <el-button type="primary" @click="loadReports">查询</el-button>
        <el-button type="success" @click="generateReport">生成日报</el-button>
      </div>

      <el-table :data="reportList" border stripe style="width: 100%; margin-top: 20px;">
        <el-table-column prop="reportNo" label="报表编号" width="150"></el-table-column>
        <el-table-column prop="reportType" label="类型" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.reportType === 'daily'">日报</el-tag>
            <el-tag v-else-if="scope.row.reportType === 'weekly'" type="success">周报</el-tag>
            <el-tag v-else type="warning">月报</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportDate" label="报表日期" width="120"></el-table-column>
        <el-table-column prop="totalProduction" label="总产量(m³)" width="120">
          <template slot-scope="scope">
            {{ scope.row.totalProduction?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgPressure" label="平均压力(MPa)" width="120">
          <template slot-scope="scope">
            {{ scope.row.avgPressure?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgFlow" label="平均流量(m³/h)" width="120">
          <template slot-scope="scope">
            {{ scope.row.avgFlow?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgTemperature" label="平均温度(°C)" width="120">
          <template slot-scope="scope">
            {{ scope.row.avgTemperature?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="energyConsumption" label="能耗(tce)" width="120">
          <template slot-scope="scope">
            {{ scope.row.energyConsumption?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="alarmCount" label="报警次数" width="100"></el-table-column>
        <el-table-column prop="createTime" label="生成时间" width="180">
          <template slot-scope="scope">
            {{ $moment(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="page"
          :page-sizes="[20, 50, 100]"
          :page-size="size"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total">
        </el-pagination>
      </div>
    </div>

    <div class="card-container" style="margin-top: 20px;">
      <h3 class="page-title">综合分析</h3>
      <el-row :gutter="20">
        <el-col :span="12">
          <div ref="productionChart" class="chart-container" style="height: 300px;"></div>
        </el-col>
        <el-col :span="12">
          <div ref="rankingChart" class="chart-container" style="height: 300px;"></div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AnalysisReport',
  data() {
    return {
      reportType: null,
      startDate: null,
      endDate: null,
      reportList: [],
      page: 1,
      size: 20,
      total: 0,
      generateDate: null,
      productionChart: null,
      rankingChart: null
    }
  },
  mounted() {
    this.loadReports()
    this.loadAnalysisData()
  },
  methods: {
    loadReports() {
      const params = {
        reportType: this.reportType,
        startDate: this.startDate,
        endDate: this.endDate,
        page: this.page,
        size: this.size
      }
      this.$axios.get(this.$baseUrl + '/analysis/report/page', { params }).then(response => {
        if (response.data.code === 200) {
          this.reportList = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    generateReport() {
      this.$prompt('请选择报表日期:', '生成日报', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: 'YYYY-MM-DD',
        inputValue: this.$moment().format('YYYY-MM-DD')
      }).then(({ value }) => {
        if (value) {
          this.$axios.post(this.$baseUrl + '/analysis/report/daily', null, {
            params: { date: value }
          }).then(response => {
            if (response.data.code === 200) {
              this.$message.success('报表生成成功')
              this.loadReports()
            } else {
              this.$message.error(response.data.message)
            }
          })
        }
      }).catch(() => {})
    },
    loadAnalysisData() {
      this.$axios.get(this.$baseUrl + '/analysis/quick/trend').then(response => {
        if (response.data.code === 200) {
          this.initProductionChart(response.data.data)
        }
      })
      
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
    initProductionChart(data) {
      if (!this.$refs.productionChart) return
      this.productionChart = this.$echarts.init(this.$refs.productionChart)
      const dates = data.data?.map(item => item.date) || []
      const productions = data.data?.map(item => parseFloat(item.total_production).toFixed(2)) || []
      const option = {
        title: { text: '产量趋势', left: 'center' },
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
      this.productionChart.setOption(option)
    },
    initRankingChart(data) {
      if (!this.$refs.rankingChart) return
      this.rankingChart = this.$echarts.init(this.$refs.rankingChart)
      const wellNos = data.map(item => item.well_no).reverse()
      const productions = data.map(item => parseFloat(item.total_production).toFixed(2)).reverse()
      const option = {
        title: { text: '油井产量排名', left: 'center' },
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
    },
    handleSizeChange(val) {
      this.size = val
      this.loadReports()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadReports()
    }
  }
}
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
}
</style>
