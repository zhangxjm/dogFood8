<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">预约管理</h2>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="患者姓名">
          <el-select v-model="searchForm.patientId" placeholder="请选择患者" clearable filterable style="width: 160px;">
            <el-option
              v-for="patient in patientList"
              :key="patient.id"
              :label="patient.name"
              :value="patient.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="医生姓名">
          <el-select v-model="searchForm.doctorId" placeholder="请选择医生" clearable filterable style="width: 160px;">
            <el-option
              v-for="doctor in doctorList"
              :key="doctor.id"
              :label="doctor.name"
              :value="doctor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="待就诊" value="PENDING" />
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="已取消" value="CANCELLED" />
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
        <el-table-column label="患者姓名" width="100">
          <template #default="{ row }">
            {{ getPatientName(row.patientId) }}
          </template>
        </el-table-column>
        <el-table-column label="医生姓名" width="100">
          <template #default="{ row }">
            {{ getDoctorName(row.doctorId) }}
          </template>
        </el-table-column>
        <el-table-column prop="appointmentDate" label="预约日期" width="120" />
        <el-table-column prop="appointmentTime" label="预约时间" width="100" />
        <el-table-column prop="reason" label="预约原因" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="success" link v-if="row.status === 'PENDING'" @click="handleComplete(row)">完成</el-button>
            <el-button size="small" type="warning" link v-if="row.status === 'PENDING'" @click="handleCancel(row)">取消</el-button>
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAppointments, updateAppointment, cancelAppointment, deleteAppointment } from '@/api/appointment'
import { getPatients } from '@/api/patient'
import { getDoctors } from '@/api/doctor'

const tableData = ref([])

const patientList = ref([])
const doctorList = ref([])
const patientMap = ref({})
const doctorMap = ref({})

const searchForm = reactive({
  patientId: '',
  doctorId: '',
  status: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const getStatusType = (status) => {
  const map = {
    PENDING: 'warning',
    COMPLETED: 'success',
    CANCELLED: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = {
    PENDING: '待就诊',
    COMPLETED: '已完成',
    CANCELLED: '已取消'
  }
  return map[status] || status
}

const loadPatients = async () => {
  try {
    const res = await getPatients({ pageNum: 1, pageSize: 100 })
    patientList.value = res.records
    patientMap.value = {}
    res.records.forEach(p => {
      patientMap.value[p.id] = p.name
    })
  } catch (error) {
    console.error('加载患者列表失败:', error)
  }
}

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

const getPatientName = (id) => {
  return patientMap.value[id] || `患者${id}`
}

const getDoctorName = (id) => {
  return doctorMap.value[id] || `医生${id}`
}

const loadData = async () => {
  try {
    const res = await getAppointments({
      patientId: searchForm.patientId || undefined,
      doctorId: searchForm.doctorId || undefined,
      status: searchForm.status || undefined,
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
  searchForm.patientId = ''
  searchForm.doctorId = ''
  searchForm.status = ''
  pagination.pageNum = 1
  loadData()
}

const handleComplete = (row) => {
  ElMessageBox.confirm('确定要完成该预约吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      await updateAppointment(row.id, { status: 'COMPLETED' })
      ElMessage.success('操作成功')
      loadData()
    } catch (error) {
      console.error('操作失败:', error)
    }
  }).catch(() => {})
}

const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消该预约吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await cancelAppointment(row.id)
      ElMessage.success('操作成功')
      loadData()
    } catch (error) {
      console.error('操作失败:', error)
    }
  }).catch(() => {})
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该预约吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteAppointment(row.id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

onMounted(() => {
  loadPatients()
  loadDoctors()
  loadData()
})
</script>
