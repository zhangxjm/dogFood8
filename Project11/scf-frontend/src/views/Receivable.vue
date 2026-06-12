<template>
  <div class="receivable-page">
    <el-card>
      <div slot="header">应收账款管理</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="receivableNo" label="应收账款编号" min-width="160"></el-table-column>
        <el-table-column prop="amount" label="金额(元)" width="140">
          <template slot-scope="scope">
            {{ formatMoney(scope.row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="debtorName" label="债务人" width="140"></el-table-column>
        <el-table-column prop="dueDate" label="到期日期" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button v-if="scope.row.status === 'PENDING'" type="text" size="small" @click="handleConfirm(scope.row)">确认</el-button>
            <el-button type="text" size="small" @click="handleView(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="应收账款详情" :visible.sync="detailVisible" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="应收账款编号">{{ currentRow.receivableNo }}</el-descriptions-item>
        <el-descriptions-item label="金额(元)">{{ formatMoney(currentRow.amount) }}</el-descriptions-item>
        <el-descriptions-item label="债务人">{{ currentRow.debtorName }}</el-descriptions-item>
        <el-descriptions-item label="到期日期">{{ currentRow.dueDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusLabel(currentRow.status) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Receivable',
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
      const map = { PENDING: 'warning', CONFIRMED: 'success', DISPUTED: 'danger' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { PENDING: '待确认', CONFIRMED: '已确认', DISPUTED: '争议' }
      return map[status] || status
    },
    fetchList() {
      this.loading = true
      request.get('/core/receivable/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取应收账款列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleConfirm(row) {
      this.$confirm('确认该应收账款?', '提示', { type: 'warning' }).then(() => {
        request.put('/core/receivable/confirm/' + row.id).then(() => {
          this.$message.success('确认成功')
          this.fetchList()
        }).catch(() => {
          this.$message.error('确认失败')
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
