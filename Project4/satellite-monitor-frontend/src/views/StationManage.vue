<template>
  <div class="station-manage">
    <el-card shadow="never">
      <div slot="header" class="card-title">
        <div class="header-left">
          <i class="el-icon-office-building"></i>
          <span>测控站管理</span>
        </div>
        <div class="header-right">
          <el-input v-model="searchKeyword" placeholder="搜索测控站名称" prefix-icon="el-icon-search" style="width: 240px;" size="medium" clearable></el-input>
          <el-button type="primary" icon="el-icon-plus" size="medium" style="margin-left: 12px;" @click="openAddDialog">新增测控站</el-button>
        </div>
      </div>
      <el-table :data="filteredStations" style="width: 100%" border stripe>
        <el-table-column prop="code" label="站点编号" width="120"></el-table-column>
        <el-table-column prop="name" label="站点名称" width="140"></el-table-column>
        <el-table-column prop="location" label="所在位置" width="160"></el-table-column>
        <el-table-column prop="longitude" label="经度" width="100" align="right">
          <template slot-scope="scope">
            {{ scope.row.longitude.toFixed(3) }}°
          </template>
        </el-table-column>
        <el-table-column prop="latitude" label="纬度" width="100" align="right">
          <template slot-scope="scope">
            {{ scope.row.latitude.toFixed(3) }}°
          </template>
        </el-table-column>
        <el-table-column prop="status" label="运行状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === '运行中' ? 'success' : 'warning'" size="small">{{ scope.row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contact" label="联系人" width="100"></el-table-column>
        <el-table-column prop="phone" label="联系电话" width="140"></el-table-column>
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="openViewDialog(scope.row)">查看</el-button>
            <el-button type="text" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="text" size="small" style="color: #f56c6c;" @click="deleteStation(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="560px">
      <el-form :model="stationForm" :rules="formRules" ref="stationForm" label-width="100px" size="medium">
        <el-form-item label="站点编号" prop="code">
          <el-input v-model="stationForm.code" placeholder="请输入站点编号" :disabled="isView"></el-input>
        </el-form-item>
        <el-form-item label="站点名称" prop="name">
          <el-input v-model="stationForm.name" placeholder="请输入站点名称" :disabled="isView"></el-input>
        </el-form-item>
        <el-form-item label="所在位置" prop="location">
          <el-input v-model="stationForm.location" placeholder="请输入所在位置" :disabled="isView"></el-input>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="经度" prop="longitude">
              <el-input-number v-model="stationForm.longitude" :precision="3" :step="0.001" :min="-180" :max="180" style="width: 100%" :disabled="isView"></el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纬度" prop="latitude">
              <el-input-number v-model="stationForm.latitude" :precision="3" :step="0.001" :min="-90" :max="90" style="width: 100%" :disabled="isView"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="运行状态" prop="status">
          <el-select v-model="stationForm.status" placeholder="请选择状态" style="width: 100%" :disabled="isView">
            <el-option label="运行中" value="运行中"></el-option>
            <el-option label="维护中" value="维护中"></el-option>
            <el-option label="停用" value="停用"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="stationForm.contact" placeholder="请输入联系人" :disabled="isView"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="stationForm.phone" placeholder="请输入联系电话" :disabled="isView"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">{{ isView ? '关闭' : '取消' }}</el-button>
        <el-button v-if="!isView" type="primary" @click="submitForm">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'StationManage',
  data() {
    return {
      stations: [],
      searchKeyword: '',
      dialogVisible: false,
      dialogType: 'add',
      isView: false,
      currentId: null,
      stationForm: {
        code: '',
        name: '',
        location: '',
        longitude: 0,
        latitude: 0,
        status: '运行中',
        contact: '',
        phone: ''
      },
      formRules: {
        code: [{ required: true, message: '请输入站点编号', trigger: 'blur' }],
        name: [{ required: true, message: '请输入站点名称', trigger: 'blur' }],
        location: [{ required: true, message: '请输入所在位置', trigger: 'blur' }],
        longitude: [{ required: true, message: '请输入经度', trigger: 'blur' }],
        latitude: [{ required: true, message: '请输入纬度', trigger: 'blur' }],
        contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
        phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
      }
    }
  },
  computed: {
    filteredStations() {
      if (!this.searchKeyword) return this.stations
      const keyword = this.searchKeyword.toLowerCase()
      return this.stations.filter(s => s.name.toLowerCase().includes(keyword) || s.code.toLowerCase().includes(keyword))
    },
    dialogTitle() {
      const map = { add: '新增测控站', edit: '编辑测控站', view: '查看测控站' }
      return map[this.dialogType] || '测控站信息'
    }
  },
  mounted() {
    this.loadStations()
  },
  methods: {
    async loadStations() {
      this.stations = await api.getStations()
    },
    openAddDialog() {
      this.dialogType = 'add'
      this.isView = false
      this.currentId = null
      this.stationForm = {
        code: '',
        name: '',
        location: '',
        longitude: 0,
        latitude: 0,
        status: '运行中',
        contact: '',
        phone: ''
      }
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.stationForm && this.$refs.stationForm.clearValidate())
    },
    openEditDialog(row) {
      this.dialogType = 'edit'
      this.isView = false
      this.currentId = row.id
      this.stationForm = { ...row }
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.stationForm && this.$refs.stationForm.clearValidate())
    },
    openViewDialog(row) {
      this.dialogType = 'view'
      this.isView = true
      this.currentId = row.id
      this.stationForm = { ...row }
      this.dialogVisible = true
    },
    async submitForm() {
      this.$refs.stationForm.validate(async valid => {
        if (valid) {
          try {
            if (this.dialogType === 'add') {
              await api.addStation({ ...this.stationForm })
              this.$message.success('新增成功')
            } else {
              await api.updateStation(this.currentId, { ...this.stationForm })
              this.$message.success('编辑成功')
            }
            this.loadStations()
            this.dialogVisible = false
          } catch (e) {
            this.$message.error('操作失败')
          }
        }
      })
    },
    deleteStation(row) {
      this.$confirm(`确认删除测控站「${row.name}」吗？此操作不可恢复。`, '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        await api.deleteStation(row.id)
        this.$message.success('删除成功')
        this.loadStations()
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.station-manage {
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
        color: #409EFF;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
    }
  }
}
</style>
