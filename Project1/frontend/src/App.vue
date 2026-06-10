<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="sidebar">
      <div style="padding: 20px; text-align: center; border-bottom: 1px solid #34495e;">
        <h3 style="color: #fff; margin: 0;">慢病管理系统</h3>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical"
        background-color="#2c3e50"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        @select="handleMenuSelect"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据概览</span>
        </el-menu-item>
        <el-menu-item index="/patients">
          <el-icon><User /></el-icon>
          <span>患者管理</span>
        </el-menu-item>
        <el-menu-item index="/doctors">
          <el-icon><Avatar /></el-icon>
          <span>医生管理</span>
        </el-menu-item>
        <el-menu-item index="/follow-ups">
          <el-icon><Document /></el-icon>
          <span>随访管理</span>
        </el-menu-item>
        <el-menu-item index="/medications">
          <el-icon><MedicineBox /></el-icon>
          <span>用药管理</span>
        </el-menu-item>
        <el-menu-item index="/vital-signs">
          <el-icon><Monitor /></el-icon>
          <span>体征数据</span>
        </el-menu-item>
        <el-menu-item index="/schedules">
          <el-icon><Calendar /></el-icon>
          <span>排班管理</span>
        </el-menu-item>
        <el-menu-item index="/appointments">
          <el-icon><Clock /></el-icon>
          <span>预约管理</span>
        </el-menu-item>
        <el-menu-item index="/workload">
          <el-icon><PieChart /></el-icon>
          <span>工作量统计</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header style="background: #fff; border-bottom: 1px solid #e4e7ed; display: flex; align-items: center; justify-content: space-between;">
        <div style="font-size: 18px; font-weight: 600;">社区医院慢性病随访管理系统</div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <el-avatar icon="UserFilled" />
          <span>管理员</span>
        </div>
      </el-header>
      <el-main class="main-container">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)

const handleMenuSelect = (index) => {
  router.push(index)
}
</script>
