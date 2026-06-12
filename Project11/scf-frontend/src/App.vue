<template>
  <div id="app">
    <router-view v-if="$route.path === '/login'" />
    <el-container v-else style="height: 100vh">
      <el-aside width="220px" class="sidebar">
        <div class="logo">SCF</div>
        <el-menu
          :default-active="$route.path"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          router
        >
          <el-menu-item index="/">
            <i class="el-icon-s-data"></i>
            <span slot="title">控制台</span>
          </el-menu-item>
          <el-menu-item index="/enterprise">
            <i class="el-icon-office-building"></i>
            <span slot="title">企业管理</span>
          </el-menu-item>
          <el-menu-item index="/receivable">
            <i class="el-icon-document"></i>
            <span slot="title">应收账款</span>
          </el-menu-item>
          <el-menu-item index="/order">
            <i class="el-icon-s-order"></i>
            <span slot="title">订单管理</span>
          </el-menu-item>
          <el-menu-item index="/financing">
            <i class="el-icon-money"></i>
            <span slot="title">融资管理</span>
          </el-menu-item>
          <el-menu-item index="/logistics">
            <i class="el-icon-truck"></i>
            <span slot="title">物流追踪</span>
          </el-menu-item>
          <el-menu-item index="/risk">
            <i class="el-icon-warning"></i>
            <span slot="title">风控中心</span>
          </el-menu-item>
          <el-menu-item index="/asset">
            <i class="el-icon-lock"></i>
            <span slot="title">资产确权</span>
          </el-menu-item>
          <el-menu-item index="/fund-flow">
            <i class="el-icon-money"></i>
            <span slot="title">资金流向</span>
          </el-menu-item>
          <el-menu-item index="/monitor">
            <i class="el-icon-monitor"></i>
            <span slot="title">数据监控</span>
          </el-menu-item>
          <el-menu-item index="/audit">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">系统日志</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header class="header">
          <span class="header-title">供应链金融多级风控与资产确权系统</span>
          <div class="header-right">
            <span class="user-info">{{ username }}</span>
            <el-button type="text" @click="handleLogout">退出登录</el-button>
          </div>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
export default {
  name: 'App',
  computed: {
    username() {
      const info = localStorage.getItem('userInfo')
      return info ? JSON.parse(info).username || '用户' : '用户'
    }
  },
  methods: {
    handleLogout() {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      this.$router.push('/login')
    }
  }
}
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
}

#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;
}

.sidebar {
  background-color: #304156;
  overflow-y: auto;
}

.sidebar .logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 4px;
  background-color: #263445;
}

.el-menu {
  border-right: none;
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  color: #606266;
  font-size: 14px;
}
</style>
