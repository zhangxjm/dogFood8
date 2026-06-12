<template>
  <div class="enterprise-page">
    <el-card>
      <div slot="header" class="card-header">
        <span>企业管理</span>
        <div>
          <el-input v-model="searchName" placeholder="搜索企业名称" style="width: 200px; margin-right: 10px" clearable @clear="fetchList" @keyup.enter.native="fetchList"></el-input>
          <el-button type="primary" icon="el-icon-search" @click="fetchList">搜索</el-button>
          <el-button type="success" icon="el-icon-plus" @click="handleAdd">新增企业</el-button>
        </div>
      </div>
      <el-table :data="tableData" v-loading="loading" stripe border empty-text="暂无数据">
        <el-table-column prop="enterpriseName" label="企业名称" min-width="150"></el-table-column>
        <el-table-column prop="creditCode" label="统一社会信用代码" min-width="180"></el-table-column>
        <el-table-column prop="legalPerson" label="法人" width="100"></el-table-column>
        <el-table-column prop="contactPhone" label="联系电话" width="140">
          <template slot-scope="scope">
            {{ maskPhone(scope.row.contactPhone) }}
          </template>
        </el-table-column>
        <el-table-column prop="creditRating" label="信用评级" width="100">
          <template slot-scope="scope">
            <el-tag :type="ratingTagType(scope.row.creditRating)">{{ scope.row.creditRating || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enterpriseType" label="企业类型" width="120"></el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'ACTIVE' ? 'success' : 'danger'">{{ scope.row.status === 'ACTIVE' ? '正常' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="text" size="small" style="color: #F56C6C" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px">
      <el-form :model="form" :rules="rules" ref="enterpriseForm" label-width="120px">
        <el-form-item label="企业名称" prop="enterpriseName">
          <el-input v-model="form.enterpriseName"></el-input>
        </el-form-item>
        <el-form-item label="信用代码" prop="creditCode">
          <el-input v-model="form.creditCode"></el-input>
        </el-form-item>
        <el-form-item label="法人" prop="legalPerson">
          <el-input v-model="form.legalPerson"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone"></el-input>
        </el-form-item>
        <el-form-item label="信用评级">
          <el-select v-model="form.creditRating" placeholder="请选择">
            <el-option label="AAA" value="AAA"></el-option>
            <el-option label="AA" value="AA"></el-option>
            <el-option label="A" value="A"></el-option>
            <el-option label="BBB" value="BBB"></el-option>
            <el-option label="BB" value="BB"></el-option>
            <el-option label="B" value="B"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="企业类型">
          <el-select v-model="form.enterpriseType" placeholder="请选择">
            <el-option label="核心企业" value="CORE"></el-option>
            <el-option label="供应商" value="SUPPLIER"></el-option>
            <el-option label="经销商" value="DISTRIBUTOR"></el-option>
            <el-option label="金融机构" value="FINANCIAL"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'Enterprise',
  data() {
    return {
      loading: false,
      submitLoading: false,
      tableData: [],
      searchName: '',
      dialogVisible: false,
      dialogTitle: '新增企业',
      form: {},
      rules: {
        enterpriseName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
        creditCode: [{ required: true, message: '请输入信用代码', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.fetchList()
  },
  methods: {
    maskPhone(phone) {
      if (!phone) return '-'
      return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
    },
    ratingTagType(rating) {
      if (rating === 'AAA') return 'success'
      if (rating === 'AA') return ''
      if (rating === 'A') return 'warning'
      return 'danger'
    },
    fetchList() {
      this.loading = true
      request.get('/core/enterprise/list', { params: { enterpriseName: this.searchName } }).then(res => {
        this.tableData = res.data || []
      }).catch(() => {
        this.$message.error('获取企业列表失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleAdd() {
      this.dialogTitle = '新增企业'
      this.form = { enterpriseName: '', creditCode: '', legalPerson: '', contactPhone: '', creditRating: '', enterpriseType: '' }
      this.dialogVisible = true
    },
    handleEdit(row) {
      this.dialogTitle = '编辑企业'
      this.form = { ...row }
      this.dialogVisible = true
    },
    handleDelete(row) {
      this.$confirm('确认删除该企业?', '提示', { type: 'warning' }).then(() => {
        request.post('/core/enterprise/save', { ...row, status: 'DELETED' }).then(() => {
          this.$message.success('删除成功')
          this.fetchList()
        })
      }).catch(() => {})
    },
    handleSubmit() {
      this.$refs.enterpriseForm.validate(valid => {
        if (!valid) return
        this.submitLoading = true
        request.post('/core/enterprise/save', this.form).then(() => {
          this.$message.success('保存成功')
          this.dialogVisible = false
          this.fetchList()
        }).catch(() => {
          this.$message.error('保存失败')
        }).finally(() => {
          this.submitLoading = false
        })
      })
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
