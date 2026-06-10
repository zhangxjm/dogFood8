<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">患者管理</h2>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增患者</el-button>
    </div>

    <div class="search-bar">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="姓名">
          <el-input v-model="searchForm.name" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item label="疾病类型">
          <el-select v-model="searchForm.diseaseType" placeholder="请选择" clearable>
            <el-option label="高血压" value="高血压" />
            <el-option label="糖尿病" value="糖尿病" />
            <el-option label="高血压合并糖尿病" value="高血压合并糖尿病" />
            <el-option label="冠心病" value="冠心病" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option label="在管" value="ACTIVE" />
            <el-option label="停用" value="INACTIVE" />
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
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="60" />
        <el-table-column prop="age" label="年龄" width="60" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="diseaseType" label="疾病类型" width="140" />
        <el-table-column prop="primaryDoctorId" label="责任医生" width="100">
          <template #default="{ row }">
            {{ doctorMap[row.primaryDoctorId] || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'danger'">
              {{ row.status === 'ACTIVE' ? '在管' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="建档时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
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
        <el-form-item label="姓名">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="formData.idCard" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="formData.phone" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="formData.gender">
            <el-radio value="男">男</el-radio>
            <el-radio value="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="出生日期">
          <el-date-picker v-model="formData.birthday" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="住址">
          <el-input v-model="formData.address" />
        </el-form-item>
        <el-form-item label="疾病类型">
          <el-select v-model="formData.diseaseType" style="width: 100%;">
            <el-option label="高血压" value="高血压" />
            <el-option label="糖尿病" value="糖尿病" />
            <el-option label="高血压合并糖尿病" value="高血压合并糖尿病" />
            <el-option label="冠心病" value="冠心病" />
          </el-select>
        </el-form-item>
        <el-form-item label="责任医生">
          <el-select v-model="formData.primaryDoctorId" style="width: 100%;">
            <el-option 
              v-for="doctor in doctors" 
              :key="doctor.id" 
              :label="doctor.name" 
              :value="doctor.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="既往病史">
          <el-input v-model="formData.medicalHistory" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="过敏史">
          <el-input v-model="formData.allergyHistory" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio value="ACTIVE">在管</el-radio>
            <el-radio value="INACTIVE">停用</el-radio>
          </el-radio-group>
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
import { useRouter } from 'vue-router'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getPatients, createPatient, updatePatient, deletePatient } from '@/api/patient'
import { getActiveDoctors } from '@/api/doctor'

const router = useRouter()

const tableData = ref([])
const doctors = ref([])
const doctorMap = ref({})
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)

const searchForm = reactive({
  name: '',
  diseaseType: '',
  status: ''
})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: null,
  name: '',
  idCard: '',
  phone: '',
  gender: '男',
  birthday: null,
  address: '',
  diseaseType: '',
  primaryDoctorId: null,
  medicalHistory: '',
  allergyHistory: '',
  status: 'ACTIVE'
})

const loadDoctors = async () => {
  try {
    doctors.value = await getActiveDoctors()
    doctorMap.value = {}
    doctors.value.forEach(d => {
      doctorMap.value[d.id] = d.name
    })
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadData = async () => {
  try {
    const res = await getPatients({
      name: searchForm.name || undefined,
      diseaseType: searchForm.diseaseType || undefined,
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
  searchForm.name = ''
  searchForm.diseaseType = ''
  searchForm.status = ''
  pagination.pageNum = 1
  loadData()
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增患者'
  Object.keys(formData).forEach(key => {
    if (key === 'gender') formData[key] = '男'
    else if (key === 'status') formData[key] = 'ACTIVE'
    else if (key === 'id') formData[key] = null
    else if (key === 'birthday') formData[key] = null
    else if (key === 'primaryDoctorId') formData[key] = null
    else formData[key] = ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑患者'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const handleView = (row) => {
  router.push(`/patients/${row.id}`)
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该患者吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deletePatient(row.id)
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
      await updatePatient(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createPatient(formData)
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
