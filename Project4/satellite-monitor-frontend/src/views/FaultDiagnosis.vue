<template>
  <div class="fault-diagnosis">
    <el-card shadow="never">
      <div slot="header" class="card-title">
        <div class="header-left">
          <i class="el-icon-warning"></i>
          <span>故障诊断</span>
        </div>
        <div class="header-right">
          <span class="filter-label">故障级别：</span>
          <el-radio-group v-model="filterLevel" size="small" @change="loadFaults">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="严重">严重</el-radio-button>
            <el-radio-button label="警告">警告</el-radio-button>
            <el-radio-button label="一般">一般</el-radio-button>
            <el-radio-button label="轻微">轻微</el-radio-button>
          </el-radio-group>
        </div>
      </div>
      <el-table :data="faults" style="width: 100%" border stripe>
        <el-table-column prop="code" label="故障编号" width="140"></el-table-column>
        <el-table-column prop="satelliteName" label="所属卫星" width="120"></el-table-column>
        <el-table-column prop="level" label="故障级别" width="100">
          <template slot-scope="scope">
            <el-tag :type="getLevelTagType(scope.row.level)" size="small">{{ scope.row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="subsystem" label="所属分系统" width="140"></el-table-column>
        <el-table-column prop="description" label="故障描述" show-overflow-tooltip></el-table-column>
        <el-table-column prop="occurTime" label="发生时间" width="170"></el-table-column>
        <el-table-column prop="status" label="处理状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === '已处理' ? 'success' : scope.row.status === '处理中' ? 'warning' : 'danger'" size="small">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handler" label="处理人" width="100">
          <template slot-scope="scope">
            {{ scope.row.handler || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewDetail(scope.row)">详情</el-button>
            <el-button type="text" size="small" :disabled="scope.row.status !== '未处理'" @click="handleFault(scope.row)">处理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :visible.sync="detailVisible" title="故障详情" width="600px">
      <div v-if="currentFault" class="detail-content">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="故障编号">{{ currentFault.code }}</el-descriptions-item>
          <el-descriptions-item label="故障级别">
            <el-tag :type="getLevelTagType(currentFault.level)" size="small">{{ currentFault.level }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="所属卫星">{{ currentFault.satelliteName }}</el-descriptions-item>
          <el-descriptions-item label="所属分系统">{{ currentFault.subsystem }}</el-descriptions-item>
          <el-descriptions-item label="发生时间">{{ currentFault.occurTime }}</el-descriptions-item>
          <el-descriptions-item label="处理状态">
            <el-tag :type="currentFault.status === '已处理' ? 'success' : currentFault.status === '处理中' ? 'warning' : 'danger'" size="small">
              {{ currentFault.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="处理人">{{ currentFault.handler || '-' }}</el-descriptions-item>
          <el-descriptions-item label="处理建议" :span="2">{{ currentFault.suggestion }}</el-descriptions-item>
          <el-descriptions-item label="故障描述" :span="2">{{ currentFault.description }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <div slot="footer">
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" :disabled="currentFault && currentFault.status !== '未处理'" @click="handleFault(currentFault)">开始处理</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'FaultDiagnosis',
  data() {
    return {
      faults: [],
      filterLevel: '',
      detailVisible: false,
      currentFault: null
    }
  },
  mounted() {
    this.loadFaults()
  },
  methods: {
    async loadFaults() {
      const params = this.filterLevel ? { level: this.filterLevel } : {}
      this.faults = await api.getFaults(params)
    },
    getLevelTagType(level) {
      const map = { '严重': 'danger', '警告': 'warning', '一般': 'info', '轻微': 'success' }
      return map[level] || 'info'
    },
    viewDetail(row) {
      this.currentFault = row
      this.detailVisible = true
    },
    async handleFault(row) {
      if (!row) return
      this.$confirm(`确认开始处理故障「${row.code}」吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        await api.handleFault(row.id)
        this.$message.success('已开始处理该故障')
        this.loadFaults()
        if (this.detailVisible) this.detailVisible = false
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.fault-diagnosis {
  .card-title {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      font-weight: 600;
      color: #303133;

      i {
        margin-right: 8px;
        color: #e6a23c;
      }
    }

    .header-right {
      display: flex;
      align-items: center;

      .filter-label {
        color: #606266;
        margin-right: 8px;
      }
    }
  }

  .detail-content {
    padding: 10px 0;
  }
}
</style>
