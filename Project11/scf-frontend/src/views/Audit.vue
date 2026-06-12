<template>
  <div class="audit-page">
    <el-card>
      <div slot="header">系统日志</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="operationType" label="操作类型" width="140"></el-table-column>
        <el-table-column prop="operationModule" label="操作模块" width="140"></el-table-column>
        <el-table-column prop="operator" label="操作人" width="120"></el-table-column>
        <el-table-column prop="targetId" label="目标ID" width="160"></el-table-column>
        <el-table-column prop="detail" label="详情" min-width="250" show-overflow-tooltip></el-table-column>
        <el-table-column prop="operationTime" label="操作时间" width="180"></el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Audit',
  data() {
    return {
      loading: false,
      tableData: []
    }
  },
  created() {
    this.fetchList()
  },
  methods: {
    fetchList() {
      this.loading = true
      request.get('/asset/audit-log/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取日志列表失败')
      }).finally(() => {
        this.loading = false
      })
    }
  }
}
</script>
