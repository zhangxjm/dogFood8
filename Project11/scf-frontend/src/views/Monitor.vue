<template>
  <div class="monitor-page" v-loading="loading">
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">同步总次数</div>
          <div class="stat-value">{{ stats.totalSyncs || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card success">
          <div class="stat-label">成功率</div>
          <div class="stat-value">{{ stats.successRate || '0%' }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">活跃监控</div>
          <div class="stat-value">{{ stats.activeMonitors || 0 }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card warning">
          <div class="stat-label">预警数</div>
          <div class="stat-value">{{ stats.warningCount || 0 }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px">
      <div slot="header">数据监控列表</div>
      <el-table :data="monitorList" stripe border empty-text="暂无数据">
        <el-table-column prop="monitorType" label="监控类型" width="140"></el-table-column>
        <el-table-column prop="sourceService" label="来源服务" width="160"></el-table-column>
        <el-table-column prop="recordCount" label="记录数" width="100"></el-table-column>
        <el-table-column prop="lastSyncTime" label="最后同步时间" width="180"></el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'RUNNING' ? 'success' : scope.row.status === 'WARNING' ? 'warning' : 'danger'">
              {{ scope.row.status === 'RUNNING' ? '运行中' : scope.row.status === 'WARNING' ? '预警' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card style="margin-top: 20px">
      <div slot="header">供应链节点关系</div>
      <el-tree
        :data="chainTree"
        :props="{ children: 'children', label: 'label' }"
        default-expand-all
        :expand-on-click-node="false"
      >
        <span class="tree-node" slot-scope="{ node, data }" style="display: flex; align-items: center; justify-content: space-between; width: 100%">
          <span>{{ node.label }}</span>
          <el-tag v-if="data.type" size="mini" :type="data.type === '核心企业' ? '' : data.type === '供应商' ? 'success' : 'warning'">{{ data.type }}</el-tag>
        </span>
      </el-tree>
      <div v-if="chainTree.length === 0" style="text-align: center; color: #909399; padding: 20px">暂无节点数据</div>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Monitor',
  data() {
    return {
      loading: false,
      stats: {},
      monitorList: [],
      chainTree: []
    }
  },
  created() {
    this.fetchData()
  },
  methods: {
    fetchData() {
      this.loading = true
      Promise.all([
        request.get('/canal/dashboard/overview').catch(() => ({})),
        request.get('/canal/monitor/list').catch(() => ({})),
        request.get('/canal/chain/tree').catch(() => ({}))
      ]).then(([overviewRes, monitorRes, chainRes]) => {
        this.stats = overviewRes.data || {}
        this.monitorList = monitorRes.data || []
        this.chainTree = chainRes.data || [
          { label: '供应链总节点', type: '', children: [
            { label: '核心企业A', type: '核心企业', children: [
              { label: '供应商A1', type: '供应商' },
              { label: '供应商A2', type: '供应商' },
              { label: '经销商A1', type: '经销商' }
            ]}
          ]}
        ]
      }).finally(() => {
        this.loading = false
      })
    }
  }
}
</script>

<style scoped>
.stat-row {
  margin-bottom: 10px;
}

.stat-card {
  text-align: center;
  padding: 10px 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
}

.stat-card.success .stat-value {
  color: #67C23A;
}

.stat-card.warning .stat-value {
  color: #E6A23C;
}
</style>
