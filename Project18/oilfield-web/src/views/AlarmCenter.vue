<template>
  <div class="alarm-center">
    <div class="card-container">
      <div class="search-bar">
        <el-select v-model="wellId" placeholder="选择油井" clearable style="width: 150px; margin-right: 10px;">
          <el-option v-for="well in wellList" :key="well.id" :label="well.wellNo" :value="well.id"></el-option>
        </el-select>
        <el-select v-model="status" placeholder="处理状态" clearable style="width: 150px; margin-right: 10px;">
          <el-option label="待处理" :value="0"></el-option>
          <el-option label="已处理" :value="1"></el-option>
        </el-select>
        <el-button type="primary" @click="loadData">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%; margin-top: 20px;">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="wellNo" label="油井编号" width="120"></el-table-column>
        <el-table-column prop="alarmType" label="报警类型" width="100"></el-table-column>
        <el-table-column prop="alarmLevel" label="报警级别" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.alarmLevel === 'critical' ? 'danger' : 'warning'">
              {{ scope.row.alarmLevel === 'critical' ? '严重' : '警告' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alarmContent" label="报警内容" min-width="250"></el-table-column>
        <el-table-column prop="alarmValue" label="报警值" width="100">
          <template slot-scope="scope">
            {{ scope.row.alarmValue?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="threshold" label="阈值" width="100">
          <template slot-scope="scope">
            {{ scope.row.threshold }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 0 ? 'danger' : 'success'">
              {{ scope.row.status === 0 ? '待处理' : '已处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alarmTime" label="报警时间" width="180">
          <template slot-scope="scope">
            {{ $moment(scope.row.alarmTime).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <el-table-column prop="handleResult" label="处理结果" min-width="150"></el-table-column>
        <el-table-column label="操作" width="150">
          <template slot-scope="scope">
            <el-button size="mini" type="primary" :disabled="scope.row.status === 1"
                       @click="handleAlarm(scope.row)">处理</el-button>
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

    <el-dialog :visible.sync="handleVisible" title="处理报警" width="500px">
      <el-form :model="handleForm" label-width="80px">
        <el-form-item label="报警信息">
          <span>{{ selectedAlarm?.alarmContent }}</span>
        </el-form-item>
        <el-form-item label="处理结果" required>
          <el-input v-model="handleForm.handleResult" type="textarea" :rows="4" placeholder="请输入处理结果"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle">确认处理</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'AlarmCenter',
  data() {
    return {
      wellId: null,
      status: null,
      wellList: [],
      tableData: [],
      page: 1,
      size: 20,
      total: 0,
      handleVisible: false,
      selectedAlarm: null,
      handleForm: {
        handleResult: ''
      }
    }
  },
  mounted() {
    this.loadWells()
    this.loadData()
  },
  methods: {
    loadWells() {
      this.$axios.get(this.$baseUrl + '/data/well/list').then(response => {
        if (response.data.code === 200) {
          this.wellList = response.data.data
        }
      })
    },
    loadData() {
      this.$axios.get(this.$baseUrl + '/data/alarm/page', {
        params: {
          wellId: this.wellId,
          status: this.status,
          page: this.page,
          size: this.size
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.tableData = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    reset() {
      this.wellId = null
      this.status = null
      this.page = 1
      this.loadData()
    },
    handleSizeChange(val) {
      this.size = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadData()
    },
    handleAlarm(row) {
      this.selectedAlarm = row
      this.handleForm.handleResult = ''
      this.handleVisible = true
    },
    submitHandle() {
      if (!this.handleForm.handleResult) {
        this.$message.warning('请输入处理结果')
        return
      }
      this.$axios.post(this.$baseUrl + '/data/alarm/handle', null, {
        params: {
          id: this.selectedAlarm.id,
          handleResult: this.handleForm.handleResult
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.$message.success('处理成功')
          this.handleVisible = false
          this.loadData()
        } else {
          this.$message.error(response.data.message)
        }
      })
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
