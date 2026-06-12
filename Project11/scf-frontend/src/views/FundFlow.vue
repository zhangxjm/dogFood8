<template>
  <div class="fund-flow-page">
    <el-card>
      <div slot="header">资金流向</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="applicationNo" label="融资编号" min-width="160"></el-table-column>
        <el-table-column prop="applicantName" label="申请人" width="120"></el-table-column>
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
        <el-table-column prop="term" label="期限" width="100">
          <template slot-scope="scope">
            {{ scope.row.term ? scope.row.term + '天' : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleTrace(scope.row)">查看流向</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="资金流向详情" :visible.sync="traceVisible" width="650px">
      <el-timeline v-if="flowList.length > 0">
        <el-timeline-item
          v-for="(item, index) in flowList"
          :key="index"
          :timestamp="item.timestamp"
          :type="flowTypeColor(item.type)"
          placement="top"
        >
          <el-card shadow="never">
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div>
                <el-tag :type="item.type === 'DISBURSE' ? 'primary' : 'success'" size="small" style="margin-right: 8px">
                  {{ item.type === 'DISBURSE' ? '放款' : '还款' }}
                </el-tag>
                <span>{{ item.description }}</span>
              </div>
              <span style="font-weight: bold; font-size: 16px">{{ formatMoney(item.amount) }} 元</span>
            </div>
            <p style="margin: 4px 0 0; color: #909399; font-size: 12px">{{ item.fromTo || '' }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <div v-else style="text-align: center; color: #909399; padding: 20px">暂无资金流向信息</div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'FundFlow',
  data() {
    return {
      loading: false,
      tableData: [],
      traceVisible: false,
      flowList: []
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
    flowTypeColor(type) {
      return type === 'DISBURSE' ? 'primary' : 'success'
    },
    fetchList() {
      this.loading = true
      request.get('/asset/financing-record/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取融资记录失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleTrace(row) {
      request.get('/distributor/fund-flow/trace/' + row.applicationId).then(res => {
        this.flowList = res.data || []
        this.traceVisible = true
      }).catch(() => {
        this.flowList = []
        this.traceVisible = true
      })
    }
  }
}
</script>
