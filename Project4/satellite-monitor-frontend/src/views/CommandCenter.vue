<template>
  <div class="command-center">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="never">
          <div slot="header" class="card-title">
            <i class="el-icon-s-promotion"></i>
            <span>下发指令</span>
          </div>
          <el-form :model="commandForm" label-width="90px" size="medium">
            <el-form-item label="目标卫星" prop="satelliteId" :rules="[{ required: true, message: '请选择卫星', trigger: 'change' }]">
              <el-select v-model="commandForm.satelliteId" placeholder="请选择卫星" style="width: 100%" @change="onSatelliteChange">
                <el-option v-for="sat in satellites" :key="sat.id" :label="sat.name + ' (' + sat.id + ')'" :value="sat.id"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="指令类型" prop="type" :rules="[{ required: true, message: '请选择指令类型', trigger: 'change' }]">
              <el-select v-model="commandForm.type" placeholder="请选择指令类型" style="width: 100%">
                <el-option label="姿态调整" value="姿态调整"></el-option>
                <el-option label="数据下传" value="数据下传"></el-option>
                <el-option label="模式切换" value="模式切换"></el-option>
                <el-option label="遥测查询" value="遥测查询"></el-option>
                <el-option label="参数设置" value="参数设置"></el-option>
                <el-option label="设备复位" value="设备复位"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="指令参数" prop="params">
              <el-input v-model="commandForm.params" type="textarea" :rows="4" placeholder="请输入指令参数，如：滚动角: -0.5°"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" icon="el-icon-send" :loading="sending" @click="sendCommand">发送指令</el-button>
              <el-button icon="el-icon-refresh-left" @click="resetForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="never">
          <div slot="header" class="card-title">
            <i class="el-icon-document"></i>
            <span>指令历史</span>
          </div>
          <el-table :data="commands" style="width: 100%" border stripe>
            <el-table-column prop="code" label="指令编号" width="160"></el-table-column>
            <el-table-column prop="satelliteName" label="目标卫星" width="120"></el-table-column>
            <el-table-column prop="type" label="指令类型" width="100"></el-table-column>
            <el-table-column prop="params" label="指令参数" show-overflow-tooltip></el-table-column>
            <el-table-column prop="sendTime" label="发送时间" width="170"></el-table-column>
            <el-table-column prop="operator" label="操作人" width="90"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === '执行成功' ? 'success' : scope.row.status === '执行中' ? 'warning' : 'danger'" size="small">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" style="margin-top: 20px;">
      <div slot="header" class="card-title">
        <i class="el-icon-message"></i>
        <span>执行状态</span>
      </div>
      <div class="status-display">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="status-item success">
              <div class="status-num">{{ successCount }}</div>
              <div class="status-label">执行成功</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="status-item warning">
              <div class="status-num">{{ pendingCount }}</div>
              <div class="status-label">执行中</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="status-item danger">
              <div class="status-num">{{ failedCount }}</div>
              <div class="status-label">执行失败</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="status-item info">
              <div class="status-num">{{ commands.length }}</div>
              <div class="status-label">总指令数</div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-card>
  </div>
</template>

<script>
import api from '../api/api'

export default {
  name: 'CommandCenter',
  data() {
    return {
      satellites: [],
      commands: [],
      sending: false,
      commandForm: {
        satelliteId: '',
        satelliteName: '',
        type: '',
        params: ''
      }
    }
  },
  computed: {
    successCount() {
      return this.commands.filter(c => c.status === '执行成功').length
    },
    pendingCount() {
      return this.commands.filter(c => c.status === '执行中').length
    },
    failedCount() {
      return this.commands.filter(c => c.status === '执行失败').length
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.satellites = await api.getSatellites()
      this.commands = await api.getCommands()
    },
    onSatelliteChange(val) {
      const sat = this.satellites.find(s => s.id === val)
      if (sat) {
        this.commandForm.satelliteName = sat.name
      }
    },
    async sendCommand() {
      if (!this.commandForm.satelliteId || !this.commandForm.type) {
        this.$message.warning('请填写必填项')
        return
      }
      this.sending = true
      try {
        await api.sendCommand({ ...this.commandForm })
        this.$message.success('指令发送成功')
        this.commands = await api.getCommands()
        this.resetForm()
      } catch (e) {
        this.$message.error('指令发送失败')
      } finally {
        this.sending = false
      }
    },
    resetForm() {
      this.commandForm = {
        satelliteId: '',
        satelliteName: '',
        type: '',
        params: ''
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.command-center {
  .card-title {
    display: flex;
    align-items: center;
    font-weight: 600;
    color: #303133;

    i {
      margin-right: 8px;
      color: #409EFF;
    }
  }

  .status-display {
    padding: 10px 0;

    .status-item {
      text-align: center;
      padding: 24px;
      border-radius: 8px;
      color: #fff;

      &.success {
        background: linear-gradient(135deg, #67c23a, #85ce61);
      }
      &.warning {
        background: linear-gradient(135deg, #e6a23c, #ebb563);
      }
      &.danger {
        background: linear-gradient(135deg, #f56c6c, #f78989);
      }
      &.info {
        background: linear-gradient(135deg, #409EFF, #66b1ff);
      }

      .status-num {
        font-size: 32px;
        font-weight: bold;
        line-height: 1;
        margin-bottom: 8px;
      }

      .status-label {
        font-size: 14px;
        opacity: 0.9;
      }
    }
  }
}
</style>
