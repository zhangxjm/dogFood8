<template>
  <div class="device-control">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="设备管理" name="device">
        <div class="card-container">
          <div class="search-bar">
            <el-select v-model="wellId" placeholder="选择油井" clearable style="width: 150px; margin-right: 10px;">
              <el-option v-for="well in wellList" :key="well.id" :label="well.wellNo" :value="well.id"></el-option>
            </el-select>
            <el-select v-model="deviceType" placeholder="设备类型" clearable style="width: 150px; margin-right: 10px;">
              <el-option label="阀门" value="valve"></el-option>
              <el-option label="泵" value="pump"></el-option>
              <el-option label="传感器" value="sensor"></el-option>
            </el-select>
            <el-button type="primary" @click="loadDevices">查询</el-button>
            <el-button type="success" @click="addDevice">添加设备</el-button>
          </div>

          <el-table :data="deviceList" border stripe style="width: 100%; margin-top: 20px;">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="deviceNo" label="设备编号" width="150"></el-table-column>
            <el-table-column prop="deviceName" label="设备名称" width="150"></el-table-column>
            <el-table-column prop="deviceType" label="设备类型" width="100">
              <template slot-scope="scope">
                <el-tag v-if="scope.row.deviceType === 'valve'">阀门</el-tag>
                <el-tag v-else-if="scope.row.deviceType === 'pump'" type="success">泵</el-tag>
                <el-tag v-else type="warning">传感器</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                  {{ scope.row.status === 1 ? '开启' : '关闭' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="location" label="位置" width="120"></el-table-column>
            <el-table-column prop="updateTime" label="更新时间" width="180">
              <template slot-scope="scope">
                {{ $moment(scope.row.updateTime).format('YYYY-MM-DD HH:mm:ss') }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template slot-scope="scope">
                <el-button size="mini" :type="scope.row.status === 1 ? 'danger' : 'success'"
                           @click="controlValve(scope.row)">
                  {{ scope.row.status === 1 ? '关闭' : '开启' }}
                </el-button>
                <el-button size="mini" type="primary" @click="editDevice(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" @click="deleteDevice(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="page"
              :page-sizes="[20, 50, 100]"
              :page-size="size"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total">
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="操作记录" name="history">
        <div class="card-container">
          <el-table :data="historyList" border stripe style="width: 100%;">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="deviceNo" label="设备编号" width="150"></el-table-column>
            <el-table-column prop="action" label="操作" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.action === 1 ? 'success' : 'danger'">
                  {{ scope.row.action === 1 ? '开启' : '关闭' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="operator" label="操作人" width="120"></el-table-column>
            <el-table-column prop="reason" label="原因" min-width="200"></el-table-column>
            <el-table-column prop="operateTime" label="操作时间" width="180">
              <template slot-scope="scope">
                {{ $moment(scope.row.operateTime).format('YYYY-MM-DD HH:mm:ss') }}
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination-container">
            <el-pagination
              @size-change="handleHistorySizeChange"
              @current-change="handleHistoryPageChange"
              :current-page="historyPage"
              :page-sizes="[20, 50, 100]"
              :page-size="historySize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="historyTotal">
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog :visible.sync="formVisible" :title="formTitle" width="600px">
      <el-form :model="deviceForm" label-width="100px">
        <el-form-item label="油井">
          <el-select v-model="deviceForm.wellId" placeholder="请选择油井">
            <el-option v-for="well in wellList" :key="well.id" :label="well.wellNo" :value="well.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="设备编号">
          <el-input v-model="deviceForm.deviceNo" placeholder="请输入设备编号"></el-input>
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="deviceForm.deviceName" placeholder="请输入设备名称"></el-input>
        </el-form-item>
        <el-form-item label="设备类型">
          <el-select v-model="deviceForm.deviceType" placeholder="请选择设备类型">
            <el-option label="阀门" value="valve"></el-option>
            <el-option label="泵" value="pump"></el-option>
            <el-option label="传感器" value="sensor"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="deviceForm.status">
            <el-radio :label="1">开启</el-radio>
            <el-radio :label="0">关闭</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="deviceForm.location" placeholder="请输入位置"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDevice">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'DeviceControl',
  data() {
    return {
      activeTab: 'device',
      wellId: null,
      deviceType: null,
      wellList: [],
      deviceList: [],
      page: 1,
      size: 20,
      total: 0,
      historyList: [],
      historyPage: 1,
      historySize: 20,
      historyTotal: 0,
      formVisible: false,
      formTitle: '添加设备',
      isEdit: false,
      deviceForm: {
        id: null,
        wellId: null,
        deviceNo: '',
        deviceName: '',
        deviceType: '',
        status: 1,
        location: ''
      }
    }
  },
  mounted() {
    this.loadWells()
    this.loadDevices()
    this.loadHistory()
  },
  watch: {
    activeTab(val) {
      if (val === 'history') {
        this.loadHistory()
      }
    }
  },
  methods: {
    loadWells() {
      this.$axios.get(this.$baseUrl + '/data/well/list').then(response => {
        if (response.data.code === 200) {
          this.wellList = response.data.data
        }
      })
    },
    loadDevices() {
      this.$axios.get(this.$baseUrl + '/device/page', {
        params: {
          wellId: this.wellId,
          deviceType: this.deviceType,
          page: this.page,
          size: this.size
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.deviceList = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    loadHistory() {
      this.$axios.get(this.$baseUrl + '/device/valve/history', {
        params: {
          page: this.historyPage,
          size: this.historySize
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.historyList = response.data.data.records
          this.historyTotal = response.data.data.total
        }
      })
    },
    handleSizeChange(val) {
      this.size = val
      this.loadDevices()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadDevices()
    },
    handleHistorySizeChange(val) {
      this.historySize = val
      this.loadHistory()
    },
    handleHistoryPageChange(val) {
      this.historyPage = val
      this.loadHistory()
    },
    controlValve(device) {
      const action = device.status === 1 ? 0 : 1
      const confirmText = device.status === 1 ? '确定要关闭该设备吗？' : '确定要开启该设备吗？'
      this.$confirm(confirmText, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$axios.post(this.$baseUrl + '/device/valve/control', {
          wellId: device.wellId,
          deviceId: device.id,
          deviceNo: device.deviceNo,
          action: action,
          operator: this.$store.state.userInfo.realName || 'operator',
          reason: '手动操作'
        }).then(response => {
          if (response.data.code === 200) {
            this.$message.success('操作成功')
            this.loadDevices()
            this.loadHistory()
          } else {
            this.$message.error(response.data.message)
          }
        })
      }).catch(() => {})
    },
    addDevice() {
      this.isEdit = false
      this.formTitle = '添加设备'
      this.deviceForm = {
        id: null,
        wellId: null,
        deviceNo: '',
        deviceName: '',
        deviceType: '',
        status: 1,
        location: ''
      }
      this.formVisible = true
    },
    editDevice(device) {
      this.isEdit = true
      this.formTitle = '编辑设备'
      this.deviceForm = { ...device }
      this.formVisible = true
    },
    submitDevice() {
      const url = this.isEdit ? '/device/update' : '/device/add'
      this.$axios.post(this.$baseUrl + url, this.deviceForm).then(response => {
        if (response.data.code === 200) {
          this.$message.success(this.isEdit ? '更新成功' : '添加成功')
          this.formVisible = false
          this.loadDevices()
        } else {
          this.$message.error(response.data.message)
        }
      })
    },
    deleteDevice(device) {
      this.$confirm('确定要删除该设备吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$axios.delete(this.$baseUrl + '/device/' + device.id).then(response => {
          if (response.data.code === 200) {
            this.$message.success('删除成功')
            this.loadDevices()
          } else {
            this.$message.error(response.data.message)
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
}
</style>
