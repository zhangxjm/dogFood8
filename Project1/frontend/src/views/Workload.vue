<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">医生工作量统计</h2>
      <div>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadData"
        />
      </div>
    </div>

    <div class="chart-card">
      <div class="chart-title">医生接诊量排行</div>
      <v-chart :option="barChartOption" style="height: 400px;" autoresize />
    </div>

    <div class="table-container" style="margin-top: 20px;">
      <el-table :data="workloadData" stripe style="width: 100%">
        <el-table-column prop="doctorName" label="医生姓名" width="120" />
        <el-table-column prop="department" label="科室" width="120" />
        <el-table-column prop="title" label="职称" width="100" />
        <el-table-column prop="patientCount" label="管理患者数" width="120" />
        <el-table-column prop="scheduleCount" label="排班次数" width="100" />
        <el-table-column prop="appointmentCount" label="预约数量" width="100" />
        <el-table-column prop="followUpCount" label="随访次数" width="100" />
        <el-table-column label="综合评分" width="150">
          <template #default="{ row }">
            <el-progress :percentage="calculateScore(row)" :color="getScoreColor(calculateScore(row))" />
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAllDoctorsWorkload } from '@/api/statistics'

const dateRange = ref([])
const workloadData = ref([])
const barChartOption = ref({})

const calculateScore = (row) => {
  const score = (row.appointmentCount * 2 + row.followUpCount * 3 + row.patientCount) / 10
  return Math.min(Math.round(score), 100)
}

const getScoreColor = (score) => {
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#f56c6c'
}

const loadData = async () => {
  try {
    let params = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const data = await getAllDoctorsWorkload(params)
    workloadData.value = data
    
    const sorted = [...data].sort((a, b) => b.appointmentCount - a.appointmentCount)
    barChartOption.value = {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['预约数量', '随访次数', '排班次数'] },
      xAxis: { type: 'category', data: sorted.map(d => d.doctorName) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '预约数量',
          type: 'bar',
          data: sorted.map(d => d.appointmentCount),
          itemStyle: { color: '#409eff' }
        },
        {
          name: '随访次数',
          type: 'bar',
          data: sorted.map(d => d.followUpCount),
          itemStyle: { color: '#67c23a' }
        },
        {
          name: '排班次数',
          type: 'bar',
          data: sorted.map(d => d.scheduleCount),
          itemStyle: { color: '#e6a23c' }
        }
      ]
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

onMounted(() => {
  loadData()
})
</script>
