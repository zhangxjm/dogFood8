<template>
  <div class="production-data">
    <div class="card-container">
      <div class="search-bar">
        <el-select v-model="wellId" placeholder="选择油井" clearable style="width: 150px; margin-right: 10px;">
          <el-option v-for="well in wellList" :key="well.id" :label="well.wellNo" :value="well.id"></el-option>
        </el-select>
        <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至"
                        start-placeholder="开始时间" end-placeholder="结束时间"
                        value-format="yyyy-MM-dd HH:mm:ss" style="width: 350px; margin-right: 10px;">
        </el-date-picker>
        <el-button type="primary" @click="loadData">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%; margin-top: 20px;">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="wellNo" label="油井编号" width="120"></el-table-column>
        <el-table-column prop="pressure" label="压力(MPa)" width="120">
          <template slot-scope="scope">
            <span :style="{ color: scope.row.dataStatus === 1 ? '#f56c6c' : '#303133' }">
              {{ scope.row.pressure?.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="flow" label="流量(m³/h)" width="120">
          <template slot-scope="scope">
            {{ scope.row.flow?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="temperature" label="温度(°C)" width="120">
          <template slot-scope="scope">
            <span :style="{ color: scope.row.dataStatus === 1 ? '#f56c6c' : '#303133' }">
              {{ scope.row.temperature?.toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="dailyProduction" label="日产量(m³)" width="120">
          <template slot-scope="scope">
            {{ scope.row.dailyProduction?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="dataStatus" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.dataStatus === 1 ? 'danger' : 'success'">
              {{ scope.row.dataStatus === 1 ? '异常' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alarmInfo" label="报警信息" min-width="200"></el-table-column>
        <el-table-column prop="collectTime" label="采集时间" width="180">
          <template slot-scope="scope">
            {{ $moment(scope.row.collectTime).format('YYYY-MM-DD HH:mm:ss') }}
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
  </div>
</template>

<script>
export default {
  name: 'ProductionData',
  data() {
    return {
      wellId: null,
      dateRange: [],
      wellList: [],
      tableData: [],
      page: 1,
      size: 20,
      total: 0
    }
  },
  mounted() {
    this.loadWells()
    this.loadData()
  },
  methods: {
    loadWells() {
      this.$axios.get(this.$baseUrl + '/data/well/list').then(response => {
        if (response.data.code === 200) {
          this.wellList = response.data.data
        }
      })
    },
    loadData() {
      this.$axios.get(this.$baseUrl + '/data/production/page', {
        params: {
          wellId: this.wellId,
          page: this.page,
          size: this.size
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.tableData = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    reset() {
      this.wellId = null
      this.dateRange = []
      this.page = 1
      this.loadData()
    },
    handleSizeChange(val) {
      this.size = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadData()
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
