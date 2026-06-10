<template>
  <div class="sidebar">
    <div class="logo">
      <i class="el-icon-s-platform"></i>
      <span>卫星监控系统</span>
    </div>
    <el-menu
      :default-active="activeMenu"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      router>
      <el-menu-item index="/dashboard">
        <i class="el-icon-s-data"></i>
        <span slot="title">首页仪表板</span>
      </el-menu-item>
      <el-menu-item index="/satellite-monitor">
        <i class="el-icon-monitor"></i>
        <span slot="title">卫星实时监控</span>
      </el-menu-item>
      <el-menu-item index="/fault-diagnosis">
        <i class="el-icon-warning"></i>
        <span slot="title">故障诊断</span>
      </el-menu-item>
      <el-menu-item index="/command-center">
        <i class="el-icon-s-operation"></i>
        <span slot="title">指令中心</span>
      </el-menu-item>
      <el-menu-item index="/data-trace">
        <i class="el-icon-search"></i>
        <span slot="title">数据溯源</span>
      </el-menu-item>
      <el-menu-item index="/station-manage">
        <i class="el-icon-office-building"></i>
        <span slot="title">测控站管理</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script>
export default {
  name: 'Sidebar',
  computed: {
    activeMenu() {
      const route = this.$route.path
      return route
    }
  }
}
</script>

<style lang="scss" scoped>
.sidebar {
  height: 100%;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b2f3a;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 2px;

  i {
    font-size: 24px;
    margin-right: 10px;
    color: #409EFF;
  }
}

.el-menu {
  border-right: none;
}
</style>
