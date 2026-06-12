<template>
  <div class="logistics-page">
    <el-card>
      <div slot="header">物流追踪</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="shipmentNo" label="运单编号" min-width="160"></el-table-column>
        <el-table-column prop="shipper" label="发货人" width="120"></el-table-column>
        <el-table-column prop="consignee" label="收货人" width="120"></el-table-column>
        <el-table-column prop="origin" label="出发地" width="120"></el-table-column>
        <el-table-column prop="destination" label="目的地" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleTrack(scope.row)">物流追踪</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="物流追踪详情" :visible.sync="trackVisible" width="600px">
      <el-timeline>
        <el-timeline-item
          v-for="(item, index) in trackList"
          :key="index"
          :timestamp="item.timestamp"
          :type="index === 0 ? 'primary' : ''"
          placement="top"
        >
          <el-card shadow="never">
            <p style="margin: 0">{{ item.description }}</p>
            <p style="margin: 4px 0 0; color: #909399; font-size: 12px">{{ item.location || '' }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <div v-if="trackList.length === 0" style="text-align: center; color: #909399; padding: 20px">暂无物流追踪信息</div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Logistics',
  data() {
    return {
      loading: false,
      tableData: [],
      trackVisible: false,
      trackList: []
    }
  },
  created() {
    this.fetchList()
  },
  methods: {
    statusTagType(status) {
      const map = { PENDING: 'warning', IN_TRANSIT: 'primary', DELIVERED: 'success', EXCEPTION: 'danger' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { PENDING: '待发货', IN_TRANSIT: '运输中', DELIVERED: '已送达', EXCEPTION: '异常' }
      return map[status] || status
    },
    fetchList() {
      this.loading = true
      request.get('/logistics/shipment/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取物流列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleTrack(row) {
      request.get('/logistics/shipment/' + row.id + '/track').then(res => {
        this.trackList = res.data || []
        this.trackVisible = true
      }).catch(() => {
        this.trackList = []
        this.trackVisible = true
      })
    }
  }
}
</script>
