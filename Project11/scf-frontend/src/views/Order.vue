<template>
  <div class="order-page">
    <el-card>
      <div slot="header" class="card-header">
        <span>订单管理</span>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="orderNo" label="订单编号" min-width="160"></el-table-column>
        <el-table-column prop="productName" label="产品名称" min-width="140"></el-table-column>
        <el-table-column prop="quantity" label="数量" width="100"></el-table-column>
        <el-table-column prop="unitPrice" label="单价" width="120">
          <template slot-scope="scope">
            {{ formatMoney(scope.row.unitPrice) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总金额" width="140">
          <template slot-scope="scope">
            {{ formatMoney(scope.row.totalAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-select v-model="scope.row.newStatus" placeholder="更新状态" size="small" style="width: 120px; margin-right: 8px" @change="val => handleStatusChange(scope.row, val)">
              <el-option label="待确认" value="PENDING"></el-option>
              <el-option label="已确认" value="CONFIRMED"></el-option>
              <el-option label="已发货" value="SHIPPED"></el-option>
              <el-option label="已完成" value="COMPLETED"></el-option>
              <el-option label="已取消" value="CANCELLED"></el-option>
            </el-select>
            <el-button type="text" size="small" @click="handleView(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="订单详情" :visible.sync="detailVisible" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="订单编号">{{ currentRow.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ currentRow.productName }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ currentRow.quantity }}</el-descriptions-item>
        <el-descriptions-item label="单价">{{ formatMoney(currentRow.unitPrice) }}</el-descriptions-item>
        <el-descriptions-item label="总金额">{{ formatMoney(currentRow.totalAmount) }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">{{ statusLabel(currentRow.status) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Order',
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
      const map = { PENDING: 'warning', CONFIRMED: '', SHIPPED: 'primary', COMPLETED: 'success', CANCELLED: 'danger' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { PENDING: '待确认', CONFIRMED: '已确认', SHIPPED: '已发货', COMPLETED: '已完成', CANCELLED: '已取消' }
      return map[status] || status
    },
    fetchList() {
      this.loading = true
      request.get('/distributor/order/list', { params: { distributorId: 3 } }).then(res => {
        this.tableData = (res.data || []).map(item => ({ ...item, newStatus: '' }))
      }).catch(() => {
        this.$message.error('获取订单列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleStatusChange(row, val) {
      request.put('/distributor/order/' + row.id + '/status', null, { params: { status: val } }).then(() => {
        this.$message.success('状态更新成功')
        this.fetchList()
      }).catch(() => {
        this.$message.error('状态更新失败')
        row.newStatus = ''
      })
    },
    handleView(row) {
      this.currentRow = row
      this.detailVisible = true
    }
  }
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
