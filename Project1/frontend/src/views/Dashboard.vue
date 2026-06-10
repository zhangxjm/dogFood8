<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">数据概览</h2>
    </div>

    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-number">{{ stats.totalPatients || 0 }}</div>
          <div class="stat-label">患者总数</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-number" style="color: #67c23a;">{{ stats.activePatients || 0 }}</div>
          <div class="stat-label">在管患者</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-number" style="color: #e6a23c;">{{ stats.totalDoctors || 0 }}</div>
          <div class="stat-label">医生总数</div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-number" style="color: #f56c6c;">{{ stats.monthlyFollowUps || 0 }}</div>
          <div class="stat-label">本月随访</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <div class="chart-card">
          <div class="chart-title">疾病类型分布</div>
          <v-chart :option="diseaseChartOption" style="height: 300px;" autoresize />
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <div class="chart-title">随访类型统计</div>
          <v-chart :option="followUpChartOption" style="height: 300px;" autoresize />
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <div class="chart-card">
          <div class="chart-title">即将到期随访</div>
          <el-table :data="upcomingFollowUps" stripe style="width: 100%">
            <el-table-column prop="patientId" label="患者ID" width="80" />
            <el-table-column prop="followUpType" label="随访类型" width="120" />
            <el-table-column prop="nextFollowUpDate" label="下次随访日期" width="140" />
            <el-table-column prop="followUpWay" label="随访方式" width="100" />
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag size="small" :type="row.status === 'COMPLETED' ? 'success' : 'warning'">
                  {{ row.status === 'COMPLETED' ? '已完成' : '待随访' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <div class="chart-title">医生工作量排行</div>
          <v-chart :option="workloadChartOption" style="height: 300px;" autoresize />
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getDashboardStatistics } from '@/api/statistics'
import { getUpcomingFollowUps } from '@/api/followUp'
import { getPatientStatistics } from '@/api/patient'
import { getFollowUpStatistics } from '@/api/followUp'
import { getAllDoctorsWorkload } from '@/api/statistics'

const stats = ref({})
const upcomingFollowUps = ref([])
const diseaseChartOption = ref({})
const followUpChartOption = ref({})
const workloadChartOption = ref({})

const loadData = async () => {
  try {
    stats.value = await getDashboardStatistics()
    
    const patientStats = await getPatientStatistics()
    const diseaseTypeStats = patientStats.diseaseTypeStats || {}
    diseaseChartOption.value = {
      tooltip: { trigger: 'item' },
      legend: { bottom: '5%', left: 'center' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
        labelLine: { show: false },
        data: Object.keys(diseaseTypeStats).map(key => ({
          name: key,
          value: diseaseTypeStats[key]
        }))
      }]
    }

    const followUpStats = await getFollowUpStatistics()
    const typeStats = followUpStats.typeStats || {}
    followUpChartOption.value = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'category', data: Object.keys(typeStats) },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: Object.values(typeStats),
        itemStyle: { color: '#409eff' },
        barWidth: '50%'
      }]
    }

    upcomingFollowUps.value = await getUpcomingFollowUps(7)

    const workloadData = await getAllDoctorsWorkload()
    workloadChartOption.value = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: workloadData.map(d => d.doctorName) },
      series: [{
        type: 'bar',
        data: workloadData.map(d => d.appointmentCount),
        itemStyle: { color: '#67c23a' },
        barWidth: '50%'
      }]
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>
