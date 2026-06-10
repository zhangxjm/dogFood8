<template>
  <div class="data-trace">
    <el-card shadow="never">
      <div slot="header" class="card-title">
        <i class="el-icon-search"></i>
        <span>数据溯源查询</span>
      </div>
      <el-form :inline="true" :model="queryForm" size="medium">
        <el-form-item label="卫星选择">
          <el-select v-model="queryForm.satelliteId" placeholder="请选择卫星" clearable style="width: 200px">
            <el-option v-for="sat in satellites" :key="sat.id" :label="sat.name + ' (' + sat.id + ')'" :value="sat.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="queryForm.startTime" type="datetime" placeholder="选择开始时间" style="width: 200px"></el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="queryForm.endTime" type="datetime" placeholder="选择结束时间" style="width: 200px"></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="queryData">查询</el-button>
          <el-button icon="el-icon-refresh-left" @click="resetQuery">重置</el-button>
          <el-button type="success" icon="el-icon-download" @click="exportData">导出数据</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" style="margin-top: 20px;">
      <div slot="header" class="card-title">
        <i class="el-icon-s-order"></i>
        <span>全链路数据展示</span>
        <span class="total-count">共 {{ traceData.length }} 条记录</span>
      </div>
      <el-table :data="traceData" style="width: 100%" border stripe>
        <el-table-column type="index" label="序号" width="60" align="center"></el-table-column>
        <el-table-column prop="satelliteName" label="卫星名称" width="120"></el-table-column>
        <el-table-column prop="dataType" label="数据类型" width="100"></el-table-column>
        <el-table-column prop="size" label="数据大小(MB)" width="120" align="right">
          <template slot-scope="scope">
            {{ scope.row.size.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="source" label="数据来源" width="120"></el-table-column>
        <el-table-column prop="target" label="接收方" width="120"></el-table-column>
        <el-table-column prop="time" label="传输时间" width="180"></el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-tag type="success" size="mini">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewChain(scope.row)">链路</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="traceData.length"
          :page-size="10"
          :current-page.sync="currentPage">
        </el-pagination>
      </div>
    </el-card>

    <el-dialog :visible.sync="chainVisible" title="数据全链路追踪" width="700px">
      <div v-if="currentTrace" class="chain-content">
        <el-steps :active="4" finish-status="success" align-center>
          <el-step title="星载传感器" description="数据采集"></el-step>
          <el-step title="星载计算机" description="数据处理"></el-step>
          <el-step title="星地链路" description="数据传输"></el-step>
          <el-step title="地面测控站" description="数据接收"></el-step>
          <el-step title="数据中心" description="数据入库"></el-step>
        </el-steps>
        <div class="chain-detail">
          <el-descriptions :column="2" border size="small" style="margin-top: 24px;">
            <el-descriptions-item label="数据ID">{{ currentTrace.id }}</el-descriptions-item>
            <el-descriptions-item label="数据类型">{{ currentTrace.dataType }}</el-descriptions-item>
            <el-descriptions-item label="数据大小">{{ currentTrace.size.toFixed(2) }} MB</el-descriptions-item>
            <el-descriptions-item label="传输时间">{{ currentTrace.time }}</el-descriptions-item>
            <el-descriptions-item label="源节点">{{ currentTrace.source }}</el-descriptions-item>
            <el-descriptions-item label="目标节点">{{ currentTrace.target }}</el-descriptions-item>
            <el-descriptions-item label="传输状态">
              <el-tag type="success" size="small">传输成功</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="数据哈希">
              <span style="font-family: monospace;">{{ generateHash() }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="chainVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'DataTrace',
  data() {
    return {
      satellites: [],
      traceData: [],
      queryForm: {
        satelliteId: '',
        startTime: '',
        endTime: ''
      },
      currentPage: 1,
      chainVisible: false,
      currentTrace: null
    }
  },
  mounted() {
    this.loadSatellites()
    this.queryData()
  },
  methods: {
    async loadSatellites() {
      this.satellites = await api.getSatellites()
    },
    async queryData() {
      const params = {}
      if (this.queryForm.satelliteId) params.satelliteId = this.queryForm.satelliteId
      if (this.queryForm.startTime) params.startTime = this.queryForm.startTime
      if (this.queryForm.endTime) params.endTime = this.queryForm.endTime
      this.traceData = await api.getDataTrace(params)
      this.$message.success('数据查询成功')
    },
    resetQuery() {
      this.queryForm = {
        satelliteId: '',
        startTime: '',
        endTime: ''
      }
      this.queryData()
    },
    exportData() {
      this.$confirm('确认导出当前查询的所有数据吗？', '导出确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        const headers = ['序号', '卫星名称', '数据类型', '数据大小(MB)', '数据来源', '接收方', '传输时间', '状态']
        const rows = this.traceData.map((t, i) => [
          i + 1, t.satelliteName, t.dataType, t.size.toFixed(2), t.source, t.target, t.time, t.status
        ])
        const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n')
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = '数据溯源_' + new Date().toLocaleDateString() + '.csv'
        link.click()
        this.$message.success('数据导出成功')
      }).catch(() => {})
    },
    viewChain(row) {
      this.currentTrace = row
      this.chainVisible = true
    },
    generateHash() {
      return '0x' + Math.random().toString(16).substr(2, 8) + Math.random().toString(16).substr(2, 8) + Math.random().toString(16).substr(2, 8)
    }
  }
}
</script>

<style lang="scss" scoped>
.data-trace {
  .card-title {
    display: flex;
    align-items: center;
    font-weight: 600;
    color: #303133;

    i {
      margin-right: 8px;
      color: #409EFF;
    }

    .total-count {
      margin-left: auto;
      font-size: 13px;
      color: #909399;
      font-weight: normal;
    }
  }

  .pagination {
    margin-top: 20px;
    text-align: right;
  }

  .chain-content {
    .chain-detail {
      padding: 10px 0;
    }
  }
}
</style>
