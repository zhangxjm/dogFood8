<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">排班管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增排班</el-button>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="医生姓名">
          <el-select v-model="searchForm.doctorId" placeholder="请选择医生" clearable filterable style="width: 200px;">
            <el-option
              v-for="doctor in doctorList"
              :key="doctor.id"
              :label="doctor.name"
              :value="doctor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadData">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-container">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="医生姓名" width="100">
          <template #default="{ row }">
            {{ getDoctorName(row.doctorId) }}
          </template>
        </el-table-column>
        <el-table-column prop="scheduleDate" label="排班日期" width="120" />
        <el-table-column prop="timeSlot" label="时段" width="80" />
        <el-table-column label="时间" width="150">
          <template #default="{ row }">
            {{ row.startTime }} - {{ row.endTime }}
          </template>
        </el-table-column>
        <el-table-column label="预约人数" width="120">
          <template #default="{ row }">
            <el-progress :percentage="(row.bookedPatients / row.maxPatients) * 100" :format="() => `${row.bookedPatients}/${row.maxPatients}`" />
          </template>
        </el-table-column>
        <el-table-column prop="location" label="地点" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'AVAILABLE' ? 'success' : 'info'">
              {{ row.status === 'AVAILABLE' ? '可预约' : '已满' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button size="small" type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin-top: 20px; text-align: right;">
        <el-pagination
          v-model:current-page="pagination.pageNum"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="医生">
          <el-select v-model="formData.doctorId" placeholder="请选择医生" filterable style="width: 100%;">
            <el-option
              v-for="doctor in doctorList"
              :key="doctor.id"
              :label="doctor.name"
              :value="doctor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排班日期">
          <el-date-picker v-model="formData.scheduleDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="时段">
          <el-select v-model="formData.timeSlot" style="width: 100%;">
            <el-option label="上午" value="上午" />
            <el-option label="下午" value="下午" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-time-picker v-model="formData.startTime" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker v-model="formData.endTime" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="最大接诊数">
          <el-input-number v-model="formData.maxPatients" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="地点">
          <el-input v-model="formData.location" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" style="width: 100%;">
            <el-option label="可预约" value="AVAILABLE" />
            <el-option label="已满" value="FULL" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '@/api/schedule'
import { getDoctors } from '@/api/doctor'

const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const doctorList = ref([])
const doctorMap = ref({})

const searchForm = reactive({
  doctorId: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: null,
  doctorId: null,
  scheduleDate: new Date(),
  timeSlot: '上午',
  startTime: null,
  endTime: null,
  maxPatients: 20,
  bookedPatients: 0,
  location: '',
  status: 'AVAILABLE'
})

const loadDoctors = async () => {
  try {
    const res = await getDoctors({ pageNum: 1, pageSize: 100 })
    doctorList.value = res.records
    doctorMap.value = {}
    res.records.forEach(d => {
      doctorMap.value[d.id] = d.name
    })
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const getDoctorName = (id) => {
  return doctorMap.value[id] || `医生${id}`
}

const loadData = async () => {
  try {
    const res = await getSchedules({
      doctorId: searchForm.doctorId || undefined,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize
    })
    tableData.value = res.records
    pagination.total = res.total
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

const resetSearch = () => {
  searchForm.doctorId = ''
  pagination.pageNum = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增排班'
  Object.assign(formData, {
    id: null,
    doctorId: null,
    scheduleDate: new Date(),
    timeSlot: '上午',
    startTime: null,
    endTime: null,
    maxPatients: 20,
    bookedPatients: 0,
    location: '',
    status: 'AVAILABLE'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑排班'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该排班吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteSchedule(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  try {
    if (isEdit.value) {
      await updateSchedule(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createSchedule(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

onMounted(() => {
  loadDoctors()
  loadData()
})
</script>
