<template>
  <div class="asset-page">
    <el-card>
      <div slot="header">资产确权</div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="assetNo" label="资产编号" min-width="160"></el-table-column>
        <el-table-column prop="enterpriseName" label="企业名称" min-width="140"></el-table-column>
        <el-table-column prop="debtorName" label="债务人" width="120"></el-table-column>
        <el-table-column prop="amount" label="金额(元)" width="140">
          <template slot-scope="scope">
            {{ formatMoney(scope.row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="rightType" label="权利类型" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="140">
          <template slot-scope="scope">
            <el-tag :type="statusTagType(scope.row.status)">{{ statusLabel(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template slot-scope="scope">
            <el-button v-if="scope.row.status === 'PENDING_CONFIRMATION'" type="text" size="small" @click="handleConfirm(scope.row)">确认</el-button>
            <el-button v-if="scope.row.status === 'CONFIRMED'" type="text" size="small" @click="handlePledge(scope.row)">质押</el-button>
            <el-button v-if="scope.row.status === 'PLEDGED'" type="text" size="small" @click="handleFinancing(scope.row)">融资</el-button>
            <el-button v-if="scope.row.status === 'FINANCING'" type="text" size="small" @click="handleRelease(scope.row)">释放</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog title="质押确认" :visible.sync="pledgeVisible" width="500px">
      <el-form :model="pledgeForm" label-width="100px">
        <el-form-item label="质押权人">
          <el-input v-model="pledgeForm.pledgee" placeholder="请输入质押权人"></el-input>
        </el-form-item>
        <el-form-item label="质押期限">
          <el-input v-model="pledgeForm.pledgePeriod" placeholder="请输入质押期限"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="pledgeVisible = false">取消</el-button>
        <el-button type="primary" :loading="actionLoading" @click="submitPledge">确定</el-button>
      </span>
    </el-dialog>

    <el-dialog title="融资申请" :visible.sync="financingVisible" width="500px">
      <el-form :model="financingForm" label-width="100px">
        <el-form-item label="融资金额(元)">
          <el-input v-model="financingForm.amount" placeholder="请输入融资金额"></el-input>
        </el-form-item>
        <el-form-item label="融资期限(天)">
          <el-input v-model="financingForm.term" placeholder="请输入融资期限"></el-input>
        </el-form-item>
        <el-form-item label="融资利率">
          <el-input v-model="financingForm.interestRate" placeholder="请输入融资利率"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="financingVisible = false">取消</el-button>
        <el-button type="primary" :loading="actionLoading" @click="submitFinancing">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Asset',
  data() {
    return {
      loading: false,
      actionLoading: false,
      tableData: [],
      pledgeVisible: false,
      financingVisible: false,
      currentRow: {},
      pledgeForm: { pledgee: '', pledgePeriod: '' },
      financingForm: { amount: '', term: '', interestRate: '' }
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
      const map = { PENDING_CONFIRMATION: 'warning', CONFIRMED: '', PLEDGED: 'primary', FINANCING: 'success', RELEASED: 'info' }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = { PENDING_CONFIRMATION: '待确认', CONFIRMED: '已确认', PLEDGED: '已质押', FINANCING: '融资中', RELEASED: '已释放' }
      return map[status] || status
    },
    fetchList() {
      this.loading = true
      request.get('/asset/asset-right/list').then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取资产列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleConfirm(row) {
      this.$confirm('确认该资产?', '提示', { type: 'warning' }).then(() => {
        request.put('/asset/asset-right/' + row.id + '/confirm').then(() => {
          this.$message.success('确认成功')
          this.fetchList()
        }).catch(() => {
          this.$message.error('确认失败')
        })
      }).catch(() => {})
    },
    handlePledge(row) {
      this.currentRow = row
      this.pledgeForm = { pledgee: '', pledgePeriod: '' }
      this.pledgeVisible = true
    },
    submitPledge() {
      this.actionLoading = true
      request.post('/asset/asset-right/' + this.currentRow.id + '/pledge', this.pledgeForm).then(() => {
        this.$message.success('质押成功')
        this.pledgeVisible = false
        this.fetchList()
      }).catch(() => {
        this.$message.error('质押失败')
      }).finally(() => {
        this.actionLoading = false
      })
    },
    handleFinancing(row) {
      this.currentRow = row
      this.financingForm = { amount: '', term: '', interestRate: '' }
      this.financingVisible = true
    },
    submitFinancing() {
      this.actionLoading = true
      request.post('/asset/asset-right/' + this.currentRow.id + '/financing', this.financingForm).then(() => {
        this.$message.success('融资申请成功')
        this.financingVisible = false
        this.fetchList()
      }).catch(() => {
        this.$message.error('融资申请失败')
      }).finally(() => {
        this.actionLoading = false
      })
    },
    handleRelease(row) {
      this.$confirm('确认释放该资产?', '提示', { type: 'warning' }).then(() => {
        request.put('/asset/asset-right/' + row.id + '/release').then(() => {
          this.$message.success('释放成功')
          this.fetchList()
        }).catch(() => {
          this.$message.error('释放失败')
        })
      }).catch(() => {})
    }
  }
}
</script>
