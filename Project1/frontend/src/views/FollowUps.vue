<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">随访管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增随访</el-button>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="患者姓名">
          <el-select v-model="searchForm.patientId" placeholder="请选择患者" clearable filterable style="width: 200px;">
            <el-option
              v-for="patient in patientList"
              :key="patient.id"
              :label="patient.name"
              :value="patient.id"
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
        <el-table-column prop="followUpDate" label="随访日期" width="120" />
        <el-table-column prop="followUpType" label="随访类型" width="100" />
        <el-table-column prop="followUpWay" label="随访方式" width="100" />
        <el-table-column prop="symptoms" label="症状" show-overflow-tooltip />
        <el-table-column prop="diagnosis" label="诊断" width="150" show-overflow-tooltip />
        <el-table-column prop="nextFollowUpDate" label="下次随访" width="120" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'COMPLETED' ? 'success' : 'warning'">
              {{ row.status === 'COMPLETED' ? '已完成' : '待随访' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" link @click="handleView(row)">查看</el-button>
            <el-button size="small" type="success" link @click="handleEdit(row)">编辑</el-button>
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="患者">
          <el-select v-model="formData.patientId" placeholder="请选择患者" filterable style="width: 100%;">
            <el-option
              v-for="patient in patientList"
              :key="patient.id"
              :label="patient.name"
              :value="patient.id"
            />
          </el-select>
        </el-form-item>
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
        <el-form-item label="随访日期">
          <el-date-picker v-model="formData.followUpDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="随访类型">
          <el-select v-model="formData.followUpType" style="width: 100%;">
            <el-option label="常规随访" value="常规随访" />
            <el-option label="专项检查" value="专项检查" />
            <el-option label="用药调整" value="用药调整" />
            <el-option label="康复指导" value="康复指导" />
            <el-option label="健康教育" value="健康教育" />
          </el-select>
        </el-form-item>
        <el-form-item label="随访方式">
          <el-select v-model="formData.followUpWay" style="width: 100%;">
            <el-option label="门诊" value="门诊" />
            <el-option label="电话" value="电话" />
            <el-option label="上门" value="上门" />
            <el-option label="视频" value="视频" />
          </el-select>
        </el-form-item>
        <el-form-item label="症状">
          <el-input v-model="formData.symptoms" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="诊断">
          <el-input v-model="formData.diagnosis" />
        </el-form-item>
        <el-form-item label="治疗方案">
          <el-input v-model="formData.treatment" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="医嘱建议">
          <el-input v-model="formData.advice" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="下次随访">
          <el-date-picker v-model="formData.nextFollowUpDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" style="width: 100%;">
            <el-option label="已完成" value="COMPLETED" />
            <el-option label="待随访" value="PENDING" />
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
import { getFollowUps, createFollowUp, updateFollowUp, deleteFollowUp } from '@/api/followUp'
import { getPatients } from '@/api/patient'
import { getDoctors } from '@/api/doctor'

const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const patientList = ref([])
const doctorList = ref([])
const patientMap = ref({})
const doctorMap = ref({})

const searchForm = reactive({
  patientId: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: null,
  patientId: null,
  doctorId: null,
  followUpDate: new Date(),
  followUpType: '常规随访',
  followUpWay: '门诊',
  symptoms: '',
  diagnosis: '',
  treatment: '',
  advice: '',
  nextFollowUpDate: null,
  status: 'COMPLETED'
})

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
    const res = await getFollowUps({
      patientId: searchForm.patientId || undefined,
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
  pagination.pageNum = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增随访'
  Object.assign(formData, {
    id: null,
    patientId: null,
    doctorId: null,
    followUpDate: new Date(),
    followUpType: '常规随访',
    followUpWay: '门诊',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    advice: '',
    nextFollowUpDate: null,
    status: 'COMPLETED'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑随访'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleView = (row) => {
  ElMessage.info('查看详情功能开发中')
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该随访记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteFollowUp(row.id)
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
      await updateFollowUp(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createFollowUp(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

onMounted(() => {
  loadPatients()
  loadDoctors()
  loadData()
})
</script>
