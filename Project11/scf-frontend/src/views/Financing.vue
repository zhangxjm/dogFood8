<template>
  <div class="financing-page">
    <el-card>
      <div slot="header">融资管理</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="applicationNo" label="申请编号" min-width="160"></el-table-column>
        <el-table-column prop="amount" label="融资金额(元)" width="160">
          <template slot-scope="scope">
            {{ formatMoney(scope.row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="interestRate" label="融资利率" width="100">
          <template slot-scope="scope">
            {{ scope.row.interestRate ? (scope.row.interestRate * 100).toFixed(2) + '%' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="term" label="融资期限" width="100">
          <template slot-scope="scope">
            {{ scope.row.term ? scope.row.term + '天' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="riskScore" label="风险评分" width="100">
          <template slot-scope="scope">
            <span :style="{ color: scope.row.riskScore > 70 ? '#F56C6C' : scope.row.riskScore > 40 ? '#E6A23C' : '#67C23A' }">
              {{ scope.row.riskScore != null ? scope.row.riskScore : '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button v-if="scope.row.status === 'PENDING_REVIEW'" type="text" size="small" style="color: #67C23A" @click="handleApprove(scope.row)">审批通过</el-button>
            <el-button v-if="scope.row.status === 'PENDING_REVIEW'" type="text" size="small" style="color: #F56C6C" @click="handleReject(scope.row)">拒绝</el-button>
            <el-button type="text" size="small" @click="handleView(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="融资详情" :visible.sync="detailVisible" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="申请编号">{{ currentRow.applicationNo }}</el-descriptions-item>
        <el-descriptions-item label="融资金额(元)">{{ formatMoney(currentRow.amount) }}</el-descriptions-item>
        <el-descriptions-item label="融资利率">{{ currentRow.interestRate ? (currentRow.interestRate * 100).toFixed(2) + '%' : '-' }}</el-descriptions-item>
        <el-descriptions-item label="融资期限">{{ currentRow.term ? currentRow.term + '天' : '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusLabel(currentRow.status) }}</el-descriptions-item>
        <el-descriptions-item label="风险评分">{{ currentRow.riskScore != null ? currentRow.riskScore : '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Financing',
  data() {
    return {
      loading: false,
      tableData: [],
      detailVisible: false,
      currentRow: {}
    }
  },
  created() {
    this.fetchList()
  },
  methods: {
    formatMoney(val) {
      return Number(val || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    statusTagType(status) {
      const map = { PENDING_REVIEW: 'warning', APPROVED: 'success', REJECTED: 'danger', DISBURSED: '', REPAID: 'info' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { PENDING_REVIEW: '待审核', APPROVED: '已审批', REJECTED: '已拒绝', DISBURSED: '已放款', REPAID: '已还款' }
      return map[status] || status
    },
    fetchList() {
      this.loading = true
      request.get('/distributor/financing/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取融资列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleApprove(row) {
      this.$confirm('确认审批通过该融资申请?', '提示', { type: 'warning' }).then(() => {
        request.put('/distributor/financing/' + row.id + '/approve').then(() => {
          this.$message.success('审批通过')
          this.fetchList()
        }).catch(() => {
          this.$message.error('操作失败')
        })
      }).catch(() => {})
    },
    handleReject(row) {
      this.$confirm('确认拒绝该融资申请?', '提示', { type: 'warning' }).then(() => {
        request.put('/distributor/financing/' + row.id + '/reject').then(() => {
          this.$message.success('已拒绝')
          this.fetchList()
        }).catch(() => {
          this.$message.error('操作失败')
        })
      }).catch(() => {})
    },
    handleView(row) {
      this.currentRow = row
      this.detailVisible = true
    }
  }
}
</script>
