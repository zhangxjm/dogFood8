<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">体征数据</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">录入体征</el-button>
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
        <el-table-column prop="recordDate" label="测量日期" width="120" />
        <el-table-column label="血压(mmHg)" width="120">
          <template #default="{ row }">
            {{ row.systolicPressure }}/{{ row.diastolicPressure }}
          </template>
        </el-table-column>
        <el-table-column label="空腹血糖" width="100">
          <template #default="{ row }">
            {{ row.bloodSugarFasting?.toFixed(1) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="餐后血糖" width="100">
          <template #default="{ row }">
            {{ row.bloodSugarPostprandial?.toFixed(1) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="heartRate" label="心率" width="80" />
        <el-table-column prop="weight" label="体重(kg)" width="100" />
        <el-table-column prop="bmi" label="BMI" width="80">
          <template #default="{ row }">{{ row.bmi?.toFixed(1) || '-' }}</template>
        </el-table-column>
        <el-table-column prop="recordSource" label="来源" width="100" />
        <el-table-column label="操作" width="120" fixed="right">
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
      <el-form :model="formData" label-width="120px">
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
        <el-form-item label="测量日期">
          <el-date-picker v-model="formData.recordDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="收缩压(mmHg)">
          <el-input-number v-model="formData.systolicPressure" :min="0" :max="300" />
        </el-form-item>
        <el-form-item label="舒张压(mmHg)">
          <el-input-number v-model="formData.diastolicPressure" :min="0" :max="200" />
        </el-form-item>
        <el-form-item label="空腹血糖(mmol/L)">
          <el-input-number v-model="formData.bloodSugarFasting" :min="0" :max="30" :step="0.1" />
        </el-form-item>
        <el-form-item label="餐后血糖(mmol/L)">
          <el-input-number v-model="formData.bloodSugarPostprandial" :min="0" :max="30" :step="0.1" />
        </el-form-item>
        <el-form-item label="心率(次/分)">
          <el-input-number v-model="formData.heartRate" :min="0" :max="200" />
        </el-form-item>
        <el-form-item label="体重(kg)">
          <el-input-number v-model="formData.weight" :min="0" :max="300" :step="0.1" />
        </el-form-item>
        <el-form-item label="身高(cm)">
          <el-input-number v-model="formData.height" :min="0" :max="300" :step="0.1" />
        </el-form-item>
        <el-form-item label="数据来源">
          <el-select v-model="formData.recordSource" style="width: 100%;">
            <el-option label="医院测量" value="医院测量" />
            <el-option label="居家自测" value="居家自测" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remarks" type="textarea" :rows="2" />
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
import { getVitalSigns, createVitalSigns, updateVitalSigns, deleteVitalSigns } from '@/api/vitalSigns'
import { getPatients } from '@/api/patient'

const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const patientList = ref([])
const patientMap = ref({})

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
  recordDate: new Date(),
  systolicPressure: null,
  diastolicPressure: null,
  bloodSugarFasting: null,
  bloodSugarPostprandial: null,
  heartRate: null,
  weight: null,
  height: null,
  recordSource: '医院测量',
  remarks: ''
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

const getPatientName = (id) => {
  return patientMap.value[id] || `患者${id}`
}

const loadData = async () => {
  try {
    const res = await getVitalSigns({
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
  dialogTitle.value = '录入体征'
  Object.assign(formData, {
    id: null,
    patientId: null,
    recordDate: new Date(),
    systolicPressure: null,
    diastolicPressure: null,
    bloodSugarFasting: null,
    bloodSugarPostprandial: null,
    heartRate: null,
    weight: null,
    height: null,
    recordSource: '医院测量',
    remarks: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑体征'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该体征记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteVitalSigns(row.id)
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
      await updateVitalSigns(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createVitalSigns(formData)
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
  loadData()
})
</script>
