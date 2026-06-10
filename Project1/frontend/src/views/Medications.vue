<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">用药管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增用药</el-button>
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
        <el-table-column label="医生" width="100">
          <template #default="{ row }">
            {{ getDoctorName(row.doctorId) }}
          </template>
        </el-table-column>
        <el-table-column prop="medicationName" label="药品名称" width="180" />
        <el-table-column prop="specification" label="规格" width="100" />
        <el-table-column prop="dosage" label="剂量" width="100" />
        <el-table-column prop="frequency" label="频次" width="120" />
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120">
          <template #default="{ row }">{{ row.endDate || '长期' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'info'">
              {{ row.status === 'ACTIVE' ? '在用' : '停用' }}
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
        <el-form-item label="药品名称">
          <el-input v-model="formData.medicationName" />
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="formData.specification" />
        </el-form-item>
        <el-form-item label="剂量">
          <el-input v-model="formData.dosage" />
        </el-form-item>
        <el-form-item label="频次">
          <el-input v-model="formData.frequency" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="formData.startDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker v-model="formData.endDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.notes" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" style="width: 100%;">
            <el-option label="在用" value="ACTIVE" />
            <el-option label="停用" value="INACTIVE" />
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
import { getMedications, createMedication, updateMedication, deleteMedication } from '@/api/medication'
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
  medicationName: '',
  specification: '',
  dosage: '',
  frequency: '',
  startDate: new Date(),
  endDate: null,
  notes: '',
  status: 'ACTIVE'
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
    const res = await getMedications({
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
  dialogTitle.value = '新增用药'
  Object.assign(formData, {
    id: null,
    patientId: null,
    doctorId: null,
    medicationName: '',
    specification: '',
    dosage: '',
    frequency: '',
    startDate: new Date(),
    endDate: null,
    notes: '',
    status: 'ACTIVE'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑用药'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该用药记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteMedication(row.id)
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
      await updateMedication(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createMedication(formData)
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
