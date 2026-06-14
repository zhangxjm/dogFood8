<template>
  <el-container class="main-container">
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <h3>油气田管控系统</h3>
      </div>
      <el-menu
        :default-active="$route.path"
        class="el-menu-vertical-demo"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#1890ff">
        <el-menu-item index="/dashboard">
          <i class="el-icon-s-home"></i>
          <span slot="title">系统总览</span>
        </el-menu-item>
        <el-menu-item index="/well-monitor">
          <i class="el-icon-monitor"></i>
          <span slot="title">油井监控</span>
        </el-menu-item>
        <el-menu-item index="/production-data">
          <i class="el-icon-s-data"></i>
          <span slot="title">生产数据</span>
        </el-menu-item>
        <el-menu-item index="/alarm-center">
          <i class="el-icon-warning"></i>
          <span slot="title">报警中心</span>
        </el-menu-item>
        <el-menu-item index="/device-control">
          <i class="el-icon-setting"></i>
          <span slot="title">设备控制</span>
        </el-menu-item>
        <el-menu-item index="/analysis-report">
          <i class="el-icon-document"></i>
          <span slot="title">分析报表</span>
        </el-menu-item>
        <el-menu-item index="/energy-analysis">
          <i class="el-icon-s-marketing"></i>
          <span slot="title">能耗分析</span>
        </el-menu-item>
        <el-menu-item index="/user-management">
          <i class="el-icon-user"></i>
          <span slot="title">用户管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <span class="title">{{ $route.meta.title }}</span>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <i class="el-icon-user-solid"></i>
              {{ userInfo.realName || userInfo.username }}
              <i class="el-icon-caret-bottom"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
export default {
  name: 'MainLayout',
  computed: {
    userInfo() {
      return this.$store.state.userInfo
    }
  },
  methods: {
    handleCommand(command) {
      if (command === 'logout') {
        this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$store.dispatch('logout')
          this.$router.push('/login')
          this.$message.success('已退出登录')
        }).catch(() => {})
      }
    }
  }
}
</script>

<style scoped>
.main-container {
  height: 100vh;
}

.sidebar {
  background-color: #001529;
  overflow: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #002140;
}

.logo h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.el-menu {
  border-right: none;
}

.header {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  line-height: 60px;
}

.header-left .title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.header-right .user-info {
  cursor: pointer;
  color: #606266;
}

.main-content {
  background-color: #f0f2f5;
  padding: 20px;
  overflow: auto;
}
</style>
