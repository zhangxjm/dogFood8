<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>油气田生产智能管控系统</h2>
        <p>Oilfield Intelligent Management System</p>
      </div>
      <el-form :model="loginForm" :rules="rules" ref="loginForm" class="login-form">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" prefix-icon="el-icon-user" size="large"></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" placeholder="请输入密码" prefix-icon="el-icon-lock" type="password" size="large"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" @click="handleLogin" style="width: 100%" :loading="loading">登录</el-button>
        </el-form-item>
      </el-form>
      <div class="login-tips">
        <p>默认账号：admin / admin123</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    return {
      loginForm: {
        username: 'admin',
        password: 'admin123'
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate((valid) => {
        if (valid) {
          this.loading = true
          this.$axios.post(this.$baseUrl + '/user/login', null, {
            params: {
              username: this.loginForm.username,
              password: this.loginForm.password
            }
          }).then(response => {
            if (response.data.code === 200) {
              const data = response.data.data
              this.$store.dispatch('login', {
                token: data.token,
                userInfo: {
                  userId: data.userId,
                  username: data.username,
                  realName: data.realName,
                  roleId: data.roleId
                }
              })
              this.$message.success('登录成功')
              this.$router.push('/dashboard')
            } else {
              this.$message.error(response.data.message)
            }
            this.loading = false
          }).catch(() => {
            this.$message.error('登录失败，请检查网络连接')
            this.loading = false
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  background: linear-gradient(135deg, #1a2980 0%, #26d0ce 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-box {
  width: 400px;
  background: #fff;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #303133;
  margin: 0 0 10px 0;
  font-size: 24px;
}

.login-header p {
  color: #909399;
  margin: 0;
  font-size: 14px;
}

.login-form {
  margin-bottom: 20px;
}

.login-tips {
  text-align: center;
  color: #909399;
  font-size: 12px;
}
</style>
