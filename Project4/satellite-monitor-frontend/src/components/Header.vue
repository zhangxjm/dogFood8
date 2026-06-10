<template>
  <div class="header">
    <div class="header-left">
      <span class="page-title">{{ pageTitle }}</span>
    </div>
    <div class="header-right">
      <el-tooltip content="刷新数据" placement="bottom">
        <el-button icon="el-icon-refresh" circle @click="handleRefresh"></el-button>
      </el-tooltip>
      <el-tooltip content="系统设置" placement="bottom">
        <el-button icon="el-icon-setting" circle></el-button>
      </el-tooltip>
      <el-dropdown @command="handleCommand">
        <span class="user-info">
          <el-avatar :size="32" icon="el-icon-user-solid"></el-avatar>
          <span class="username">管理员</span>
          <i class="el-icon-caret-bottom"></i>
        </span>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="profile">个人中心</el-dropdown-item>
          <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Header',
  computed: {
    pageTitle() {
      return this.$route.meta.title || '卫星监控系统'
    }
  },
  methods: {
    handleRefresh() {
      this.$emit('refresh')
      this.$message.success('数据刷新成功')
    },
    handleCommand(command) {
      if (command === 'logout') {
        this.$message.info('已退出登录')
      } else if (command === 'profile') {
        this.$message.info('个人中心')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  margin-left: 220px;
}

.header-left {
  .page-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;

  .user-info {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 0 8px;

    .username {
      margin-left: 8px;
      color: #606266;
    }

    i {
      margin-left: 4px;
      color: #606266;
    }
  }
}
</style>
