<template>
  <div>
    <div class="page-header">
      <div style="display: flex; align-items: center; gap: 12px;">
        <el-button :icon="ArrowLeft" circle @click="goBack" />
        <h2 class="page-title">患者详情</h2>
      </div>
      <div style="display: flex; gap: 8px;">
        <el-button type="primary" :icon="Plus" @click="addFollowUp">新增随访</el-button>
        <el-button type="success" :icon="Plus" @click="addVitalSigns">录入体征</el-button>
        <el-button type="warning" :icon="Plus" @click="addMedication">新增用药</el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="8">
        <div class="stat-card" style="margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 16px;">
            <el-avatar :size="64" icon="UserFilled" />
            <div>
              <h3 style="margin: 0 0 8px 0;">{{ patient?.name }}</h3>
              <div style="color: #909399; font-size: 14px;">
                {{ patient?.gender }} | {{ patient?.age }}岁 | {{ patient?.diseaseType }}
              </div>
            </div>
          </div>
          <el-divider />
          <div style="font-size: 14px; color: #606266; line-height: 2;">
            <div><strong>身份证号：</strong>{{ patient?.idCard }}</div>
            <div><strong>联系电话：</strong>{{ patient?.phone }}</div>
            <div><strong>家庭住址：</strong>{{ patient?.address }}</div>
            <div><strong>既往病史：</strong>{{ patient?.medicalHistory }}</div>
            <div><strong>过敏史：</strong>{{ patient?.allergyHistory }}</div>
            <div><strong>责任医生：</strong>{{ doctorName }}</div>
          </div>
        </div>

        <div class="chart-card">
          <div class="chart-title">最新体征</div>
          <div v-if="latestVitalSigns" style="font-size: 14px; line-height: 2.2;">
            <div style="display: flex; justify-content: space-between;">
              <span>血压：</span>
              <span style="color: #409eff; font-weight: 600;">
                {{ latestVitalSigns.systolicPressure }}/{{ latestVitalSigns.diastolicPressure }} mmHg
              </span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>空腹血糖：</span>
              <span style="color: #67c23a; font-weight: 600;">
                {{ latestVitalSigns.bloodSugarFasting?.toFixed(1) }} mmol/L
              </span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>餐后血糖：</span>
              <span style="color: #e6a23c; font-weight: 600;">
                {{ latestVitalSigns.bloodSugarPostprandial?.toFixed(1) }} mmol/L
              </span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>心率：</span>
              <span>{{ latestVitalSigns.heartRate }} 次/分</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>BMI：</span>
              <span>{{ latestVitalSigns.bmi?.toFixed(1) }}</span>
            </div>
            <div style="color: #909399; margin-top: 8px;">
              测量日期：{{ latestVitalSigns.recordDate }}
            </div>
          </div>
          <div v-else style="text-align: center; color: #909399; padding: 20px;">
            暂无体征数据
          </div>
        </div>
      </el-col>

      <el-col :span="16">
        <el-tabs v-model="activeTab" type="card">
          <el-tab-pane label="体征趋势" name="vital">
            <div class="chart-card">
              <div class="chart-title">
                血压血糖趋势
                <el-select v-model="trendDays" size="small" style="margin-left: 12px; width: 100px;" @change="loadTrend">
                  <el-option :label="近7天" :value="7" />
                  <el-option :label="近30天" :value="30" />
                  <el-option :label="近90天" :value="90" />
                </el-select>
              </div>
              <v-chart :option="bloodPressureChart" style="height: 280px;" autoresize />
            </div>
            <div class="chart-card">
              <div class="chart-title">血糖趋势</div>
              <v-chart :option="bloodSugarChart" style="height: 280px;" autoresize />
            </div>
          </el-tab-pane>

          <el-tab-pane label="随访记录" name="followup">
            <div class="table-container">
              <el-table :data="followUpList" stripe>
                <el-table-column prop="followUpDate" label="随访日期" width="120" />
                <el-table-column prop="followUpType" label="随访类型" width="120" />
                <el-table-column prop="followUpWay" label="随访方式" width="100" />
                <el-table-column prop="symptoms" label="症状" />
                <el-table-column prop="diagnosis" label="诊断" width="150" />
                <el-table-column prop="nextFollowUpDate" label="下次随访" width="120" />
                <el-table-column label="操作" width="100">
                  <template #default="{ row }">
                    <el-button size="small" type="primary" link @click="viewFollowUp(row)">查看</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>

          <el-tab-pane label="用药记录" name="medication">
            <div class="table-container">
              <el-table :data="medicationList" stripe>
                <el-table-column prop="medicationName" label="药品名称" width="180" />
                <el-table-column prop="specification" label="规格" width="100" />
                <el-table-column prop="dosage" label="剂量" width="100" />
                <el-table-column prop="frequency" label="频次" width="120" />
                <el-table-column prop="startDate" label="开始日期" width="120" />
                <el-table-column prop="endDate" label="结束日期" width="120">
                  <template #default="{ row }">
                    {{ row.endDate || '长期' }}
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="80">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'info'">
                      {{ row.status === 'ACTIVE' ? '在用' : '停用' }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>

    <el-dialog v-model="followUpDialogVisible" title="新增随访" width="600px">
      <el-form :model="followUpForm" label-width="100px">
        <el-form-item label="随访日期">
          <el-date-picker v-model="followUpForm.followUpDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="随访类型">
          <el-select v-model="followUpForm.followUpType" style="width: 100%;">
            <el-option label="常规随访" value="常规随访" />
            <el-option label="专项检查" value="专项检查" />
            <el-option label="用药调整" value="用药调整" />
            <el-option label="康复指导" value="康复指导" />
            <el-option label="健康教育" value="健康教育" />
          </el-select>
        </el-form-item>
        <el-form-item label="随访方式">
          <el-select v-model="followUpForm.followUpWay" style="width: 100%;">
            <el-option label="门诊" value="门诊" />
            <el-option label="电话" value="电话" />
            <el-option label="上门" value="上门" />
            <el-option label="视频" value="视频" />
          </el-select>
        </el-form-item>
        <el-form-item label="症状">
          <el-input v-model="followUpForm.symptoms" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="诊断">
          <el-input v-model="followUpForm.diagnosis" />
        </el-form-item>
        <el-form-item label="治疗方案">
          <el-input v-model="followUpForm.treatment" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="医嘱建议">
          <el-input v-model="followUpForm.advice" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="下次随访">
          <el-date-picker v-model="followUpForm.nextFollowUpDate" type="date" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="followUpDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFollowUp">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="vitalSignsDialogVisible" title="录入体征" width="500px">
      <el-form :model="vitalSignsForm" label-width="120px">
        <el-form-item label="测量日期">
          <el-date-picker v-model="vitalSignsForm.recordDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="收缩压(mmHg)">
          <el-input-number v-model="vitalSignsForm.systolicPressure" :min="0" :max="300" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="舒张压(mmHg)">
          <el-input-number v-model="vitalSignsForm.diastolicPressure" :min="0" :max="200" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="空腹血糖(mmol/L)">
          <el-input-number v-model="vitalSignsForm.bloodSugarFasting" :min="0" :max="30" :step="0.1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="餐后血糖(mmol/L)">
          <el-input-number v-model="vitalSignsForm.bloodSugarPostprandial" :min="0" :max="30" :step="0.1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="心率(次/分)">
          <el-input-number v-model="vitalSignsForm.heartRate" :min="0" :max="200" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="体重(kg)">
          <el-input-number v-model="vitalSignsForm.weight" :min="0" :max="300" :step="0.1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="身高(cm)">
          <el-input-number v-model="vitalSignsForm.height" :min="0" :max="300" :step="0.1" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="数据来源">
          <el-select v-model="vitalSignsForm.recordSource" style="width: 100%;">
            <el-option label="医院测量" value="医院测量" />
            <el-option label="居家自测" value="居家自测" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="vitalSignsDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitVitalSigns">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="medicationDialogVisible" title="新增用药" width="500px">
      <el-form :model="medicationForm" label-width="100px">
        <el-form-item label="药品名称">
          <el-input v-model="medicationForm.medicationName" />
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="medicationForm.specification" />
        </el-form-item>
        <el-form-item label="剂量">
          <el-input v-model="medicationForm.dosage" />
        </el-form-item>
        <el-form-item label="频次">
          <el-input v-model="medicationForm.frequency" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="medicationForm.startDate" type="date" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="medicationForm.notes" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="medicationDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitMedication">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getPatient } from '@/api/patient'
import { getDoctor } from '@/api/doctor'
import { getPatientFollowUps, createFollowUp } from '@/api/followUp'
import { getPatientMedications, createMedication } from '@/api/medication'
import { getLatestVitalSigns, getVitalSignsTrend, createVitalSigns } from '@/api/vitalSigns'

const route = useRoute()
const router = useRouter()

const patientId = route.params.id
const patient = ref(null)
const doctorName = ref('')
const activeTab = ref('vital')
const trendDays = ref(30)
const latestVitalSigns = ref(null)
const followUpList = ref([])
const medicationList = ref([])

const bloodPressureChart = ref({})
const bloodSugarChart = ref({})

const followUpDialogVisible = ref(false)
const vitalSignsDialogVisible = ref(false)
const medicationDialogVisible = ref(false)

const followUpForm = reactive({
  followUpDate: new Date(),
  followUpType: '常规随访',
  followUpWay: '门诊',
  symptoms: '',
  diagnosis: '',
  treatment: '',
  advice: '',
  nextFollowUpDate: null
})

const vitalSignsForm = reactive({
  recordDate: new Date(),
  systolicPressure: null,
  diastolicPressure: null,
  bloodSugarFasting: null,
  bloodSugarPostprandial: null,
  heartRate: null,
  weight: null,
  height: null,
  recordSource: '医院测量'
})

const medicationForm = reactive({
  medicationName: '',
  specification: '',
  dosage: '',
  frequency: '',
  startDate: new Date(),
  notes: ''
})

const loadPatient = async () => {
  try {
    patient.value = await getPatient(patientId)
    if (patient.value.primaryDoctorId) {
      const doctor = await getDoctor(patient.value.primaryDoctorId)
      doctorName.value = doctor?.name || '-'
    }
  } catch (error) {
    console.error('加载患者信息失败:', error)
  }
}

const loadLatestVital = async () => {
  try {
    latestVitalSigns.value = await getLatestVitalSigns(patientId)
  } catch (error) {
    console.error('加载最新体征失败:', error)
  }
}

const loadTrend = async () => {
  try {
    const data = await getVitalSignsTrend(patientId, trendDays.value)
    bloodPressureChart.value = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['收缩压', '舒张压'] },
      xAxis: { type: 'category', data: data.dates },
      yAxis: { type: 'value', name: 'mmHg' },
      series: [
        { name: '收缩压', type: 'line', data: data.systolicPressures, smooth: true, itemStyle: { color: '#f56c6c' } },
        { name: '舒张压', type: 'line', data: data.diastolicPressures, smooth: true, itemStyle: { color: '#409eff' } }
      ]
    }
    bloodSugarChart.value = {
      tooltip: { trigger: 'axis' },
      legend: { data: ['空腹血糖', '餐后血糖'] },
      xAxis: { type: 'category', data: data.dates },
      yAxis: { type: 'value', name: 'mmol/L' },
      series: [
        { name: '空腹血糖', type: 'line', data: data.fastingSugars, smooth: true, itemStyle: { color: '#67c23a' } },
        { name: '餐后血糖', type: 'line', data: data.postprandialSugars, smooth: true, itemStyle: { color: '#e6a23c' } }
      ]
    }
  } catch (error) {
    console.error('加载趋势数据失败:', error)
  }
}

const loadFollowUps = async () => {
  try {
    followUpList.value = await getPatientFollowUps(patientId)
  } catch (error) {
    console.error('加载随访记录失败:', error)
  }
}

const loadMedications = async () => {
  try {
    medicationList.value = await getPatientMedications(patientId)
  } catch (error) {
    console.error('加载用药记录失败:', error)
  }
}

const goBack = () => {
  router.back()
}

const addFollowUp = () => {
  Object.assign(followUpForm, {
    followUpDate: new Date(),
    followUpType: '常规随访',
    followUpWay: '门诊',
    symptoms: '',
    diagnosis: '',
    treatment: '',
    advice: '',
    nextFollowUpDate: null
  })
  followUpDialogVisible.value = true
}

const submitFollowUp = async () => {
  try {
    await createFollowUp({
      ...followUpForm,
      patientId: patientId,
      doctorId: patient.value.primaryDoctorId
    })
    ElMessage.success('添加成功')
    followUpDialogVisible.value = false
    loadFollowUps()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const addVitalSigns = () => {
  Object.assign(vitalSignsForm, {
    recordDate: new Date(),
    systolicPressure: null,
    diastolicPressure: null,
    bloodSugarFasting: null,
    bloodSugarPostprandial: null,
    heartRate: null,
    weight: null,
    height: null,
    recordSource: '医院测量'
  })
  vitalSignsDialogVisible.value = true
}

const submitVitalSigns = async () => {
  try {
    await createVitalSigns({
      ...vitalSignsForm,
      patientId: patientId
    })
    ElMessage.success('添加成功')
    vitalSignsDialogVisible.value = false
    loadLatestVital()
    loadTrend()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const addMedication = () => {
  Object.assign(medicationForm, {
    medicationName: '',
    specification: '',
    dosage: '',
    frequency: '',
    startDate: new Date(),
    notes: ''
  })
  medicationDialogVisible.value = true
}

const submitMedication = async () => {
  try {
    await createMedication({
      ...medicationForm,
      patientId: patientId,
      doctorId: patient.value.primaryDoctorId
    })
    ElMessage.success('添加成功')
    medicationDialogVisible.value = false
    loadMedications()
  } catch (error) {
    console.error('提交失败:', error)
  }
}

const viewFollowUp = (row) => {
  ElMessage.info('查看随访详情功能开发中')
}

onMounted(() => {
  loadPatient()
  loadLatestVital()
  loadTrend()
  loadFollowUps()
  loadMedications()
})
</script>
