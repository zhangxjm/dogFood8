<template>
  <div class="risk-page">
    <el-card>
      <div slot="header">风控中心</div>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="贷前审核" name="pre">
          <el-form :model="preForm" label-width="120px" style="max-width: 600px">
            <el-form-item label="企业ID">
              <el-input v-model="preForm.enterpriseId" placeholder="请输入企业ID"></el-input>
            </el-form-item>
            <el-form-item label="融资金额">
              <el-input v-model="preForm.amount" placeholder="请输入融资金额"></el-input>
            </el-form-item>
            <el-form-item label="融资期限(天)">
              <el-input v-model="preForm.term" placeholder="请输入融资期限"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="preLoading" @click="submitPreAssessment">提交评估</el-button>
            </el-form-item>
          </el-form>
          <el-card v-if="preResult" shadow="never" style="max-width: 600px; margin-top: 20px">
            <div slot="header">评估结果</div>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="风险评分">
                <span :style="{ color: preResult.riskScore > 70 ? '#F56C6C' : preResult.riskScore > 40 ? '#E6A23C' : '#67C23A', fontWeight: 'bold' }">
                  {{ preResult.riskScore }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="风险等级">
                <el-tag :type="riskLevelType(preResult.riskLevel)">{{ preResult.riskLevel }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="建议">{{ preResult.suggestion || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-tab-pane>

        <el-tab-pane label="贷中监控" name="mid">
          <el-table :data="warningList" v-loading="midLoading" stripe border empty-text="暂无预警记录">
            <el-table-column prop="warningType" label="预警类型" width="140"></el-table-column>
            <el-table-column prop="warningLevel" label="预警等级" width="120">
              <template slot-scope="scope">
                <el-tag :type="warningLevelType(scope.row.warningLevel)">{{ warningLevelLabel(scope.row.warningLevel) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
            <el-table-column prop="enterpriseName" label="关联企业" width="140"></el-table-column>
            <el-table-column prop="createdAt" label="预警时间" width="160"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 'RESOLVED' ? 'success' : 'warning'">{{ scope.row.status === 'RESOLVED' ? '已处理' : '待处理' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template slot-scope="scope">
                <el-button v-if="scope.row.status !== 'RESOLVED'" type="text" size="small" @click="handleResolve(scope.row)">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="贷后催收" name="post">
          <el-table :data="collectionList" v-loading="postLoading" stripe border empty-text="暂无催收记录">
            <el-table-column prop="applicationNo" label="融资编号" min-width="160"></el-table-column>
            <el-table-column prop="enterpriseName" label="借款企业" width="140"></el-table-column>
            <el-table-column prop="amount" label="融资金额(元)" width="140">
              <template slot-scope="scope">
                {{ formatMoney(scope.row.amount) }}
              </template>
            </el-table-column>
            <el-table-column prop="overdueDays" label="逾期天数" width="100"></el-table-column>
            <el-table-column prop="status" label="催收状态" width="120">
              <template slot-scope="scope">
                <el-tag :type="collectionStatusType(scope.row.status)">{{ collectionStatusLabel(scope.row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template slot-scope="scope">
                <el-button v-if="scope.row.status === 'PENDING'" type="text" size="small" @click="handleCollection(scope.row)">执行催收</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Risk',
  data() {
    return {
      activeTab: 'pre',
      preForm: { enterpriseId: '', amount: '', term: '' },
      preLoading: false,
      preResult: null,
      midLoading: false,
      warningList: [],
      postLoading: false,
      collectionList: []
    }
  },
  watch: {
    activeTab(val) {
      if (val === 'mid') this.fetchWarnings()
      if (val === 'post') this.fetchCollections()
    }
  },
  created() {
  },
  methods: {
    formatMoney(val) {
      return Number(val || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    riskLevelType(level) {
      const map = { LOW: 'success', MEDIUM: 'warning', HIGH: 'danger', CRITICAL: 'danger' }
      return map[level] || 'info'
    },
    warningLevelType(level) {
      const map = { LOW: 'success', MEDIUM: 'warning', HIGH: 'danger', CRITICAL: 'danger' }
      return map[level] || 'info'
    },
    warningLevelLabel(level) {
      const map = { LOW: '低', MEDIUM: '中', HIGH: '高', CRITICAL: '严重' }
      return map[level] || level
    },
    collectionStatusType(status) {
      const map = { PENDING: 'warning', IN_PROGRESS: 'primary', COMPLETED: 'success' }
      return map[status] || 'info'
    },
    collectionStatusLabel(status) {
      const map = { PENDING: '待催收', IN_PROGRESS: '催收中', COMPLETED: '已完成' }
      return map[status] || status
    },
    submitPreAssessment() {
      this.preLoading = true
      request.post('/risk/pre-loan/assess', this.preForm).then(res => {
        this.preResult = res.data
      }).catch(() => {
        this.$message.error('评估失败')
      }).finally(() => {
        this.preLoading = false
      })
    },
    fetchWarnings() {
      this.midLoading = true
      request.get('/risk/warning/active').then(res => {
        this.warningList = res.data || []
      }).catch(() => {
        this.$message.error('获取预警列表失败')
      }).finally(() => {
        this.midLoading = false
      })
    },
    handleResolve(row) {
      this.$confirm('确认处理该预警?', '提示', { type: 'warning' }).then(() => {
        request.put('/risk/warning/' + row.id + '/resolve').then(() => {
          this.$message.success('处理成功')
          this.fetchWarnings()
        }).catch(() => {
          this.$message.error('处理失败')
        })
      }).catch(() => {})
    },
    fetchCollections() {
      this.postLoading = true
      request.get('/risk/post-loan/collection/list').then(res => {
        this.collectionList = res.data || []
      }).catch(() => {
        this.$message.error('获取催收列表失败')
      }).finally(() => {
        this.postLoading = false
      })
    },
    handleCollection(row) {
      this.$confirm('确认执行催收?', '提示', { type: 'warning' }).then(() => {
        request.post('/risk/post-loan/collection/' + row.id + '/execute').then(() => {
          this.$message.success('催收已执行')
          this.fetchCollections()
        }).catch(() => {
          this.$message.error('操作失败')
        })
      }).catch(() => {})
    }
  }
}
</script>
