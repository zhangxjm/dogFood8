<template>
  <div class="user-management">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="用户管理" name="user">
        <div class="card-container">
          <div class="search-bar">
            <el-input v-model="keyword" placeholder="请输入用户名/姓名/手机号" style="width: 250px;" clearable>
              <el-button slot="append" icon="el-icon-search" @click="loadUsers"></el-button>
            </el-input>
            <el-button type="success" style="margin-left: 10px;" @click="addUser">添加用户</el-button>
          </div>

          <el-table :data="userList" border stripe style="width: 100%; margin-top: 20px;">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="username" label="用户名" width="150"></el-table-column>
            <el-table-column prop="realName" label="姓名" width="120"></el-table-column>
            <el-table-column prop="phone" label="手机号" width="150"></el-table-column>
            <el-table-column prop="email" label="邮箱" width="200"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                  {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180">
              <template slot-scope="scope">
                {{ $moment(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template slot-scope="scope">
                <el-button size="mini" type="primary" @click="editUser(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" @click="deleteUser(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="page"
              :page-sizes="[20, 50, 100]"
              :page-size="size"
              layout="total, sizes, prev, pager, next, jumper"
              :total="total">
            </el-pagination>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="角色管理" name="role">
        <div class="card-container">
          <div class="search-bar">
            <el-button type="success" @click="addRole">添加角色</el-button>
          </div>

          <el-table :data="roleList" border stripe style="width: 100%; margin-top: 20px;">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="roleCode" label="角色编码" width="150"></el-table-column>
            <el-table-column prop="roleName" label="角色名称" width="150"></el-table-column>
            <el-table-column prop="description" label="描述" min-width="200"></el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                  {{ scope.row.status === 1 ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180">
              <template slot-scope="scope">
                {{ $moment(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template slot-scope="scope">
                <el-button size="mini" type="primary" @click="editRole(scope.row)">编辑</el-button>
                <el-button size="mini" type="danger" @click="deleteRole(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog :visible.sync="userFormVisible" :title="userFormTitle" width="600px">
      <el-form :model="userForm" label-width="100px">
        <el-form-item label="用户名" :required="!isEditUser">
          <el-input v-model="userForm.username" placeholder="请输入用户名" :disabled="isEditUser"></el-input>
        </el-form-item>
        <el-form-item label="密码" :required="!isEditUser">
          <el-input v-model="userForm.password" type="password" :placeholder="isEditUser ? '不修改请留空' : '请输入密码'"></el-input>
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input v-model="userForm.realName" placeholder="请输入姓名"></el-input>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="userForm.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userForm.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="userForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="userFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitUser">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog :visible.sync="roleFormVisible" :title="roleFormTitle" width="500px">
      <el-form :model="roleForm" label-width="100px">
        <el-form-item label="角色编码" required>
          <el-input v-model="roleForm.roleCode" placeholder="请输入角色编码"></el-input>
        </el-form-item>
        <el-form-item label="角色名称" required>
          <el-input v-model="roleForm.roleName" placeholder="请输入角色名称"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="roleForm.description" type="textarea" :rows="3" placeholder="请输入描述"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="roleForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="roleFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRole">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'UserManagement',
  data() {
    return {
      activeTab: 'user',
      keyword: '',
      userList: [],
      page: 1,
      size: 20,
      total: 0,
      roleList: [],
      userFormVisible: false,
      userFormTitle: '添加用户',
      isEditUser: false,
      userForm: {
        id: null,
        username: '',
        password: '',
        realName: '',
        phone: '',
        email: '',
        status: 1
      },
      roleFormVisible: false,
      roleFormTitle: '添加角色',
      isEditRole: false,
      roleForm: {
        id: null,
        roleCode: '',
        roleName: '',
        description: '',
        status: 1
      }
    }
  },
  mounted() {
    this.loadUsers()
    this.loadRoles()
  },
  methods: {
    loadUsers() {
      this.$axios.get(this.$baseUrl + '/user/page', {
        params: {
          keyword: this.keyword,
          page: this.page,
          size: this.size
        }
      }).then(response => {
        if (response.data.code === 200) {
          this.userList = response.data.data.records
          this.total = response.data.data.total
        }
      })
    },
    loadRoles() {
      this.$axios.get(this.$baseUrl + '/user/role/page', {
        params: { page: 1, size: 100 }
      }).then(response => {
        if (response.data.code === 200) {
          this.roleList = response.data.data.records
        }
      })
    },
    handleSizeChange(val) {
      this.size = val
      this.loadUsers()
    },
    handleCurrentChange(val) {
      this.page = val
      this.loadUsers()
    },
    addUser() {
      this.isEditUser = false
      this.userFormTitle = '添加用户'
      this.userForm = {
        id: null,
        username: '',
        password: '',
        realName: '',
        phone: '',
        email: '',
        status: 1
      }
      this.userFormVisible = true
    },
    editUser(user) {
      this.isEditUser = true
      this.userFormTitle = '编辑用户'
      this.userForm = { ...user, password: '' }
      this.userFormVisible = true
    },
    submitUser() {
      const url = this.isEditUser ? '/user/update' : '/user/add'
      this.$axios.post(this.$baseUrl + url, this.userForm).then(response => {
        if (response.data.code === 200) {
          this.$message.success(this.isEditUser ? '更新成功' : '添加成功')
          this.userFormVisible = false
          this.loadUsers()
        } else {
          this.$message.error(response.data.message)
        }
      })
    },
    deleteUser(user) {
      this.$confirm('确定要删除该用户吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$axios.delete(this.$baseUrl + '/user/' + user.id).then(response => {
          if (response.data.code === 200) {
            this.$message.success('删除成功')
            this.loadUsers()
          } else {
            this.$message.error(response.data.message)
          }
        })
      }).catch(() => {})
    },
    addRole() {
      this.isEditRole = false
      this.roleFormTitle = '添加角色'
      this.roleForm = {
        id: null,
        roleCode: '',
        roleName: '',
        description: '',
        status: 1
      }
      this.roleFormVisible = true
    },
    editRole(role) {
      this.isEditRole = true
      this.roleFormTitle = '编辑角色'
      this.roleForm = { ...role }
      this.roleFormVisible = true
    },
    submitRole() {
      const url = this.isEditRole ? '/user/role/update' : '/user/role/add'
      this.$axios.post(this.$baseUrl + url, this.roleForm).then(response => {
        if (response.data.code === 200) {
          this.$message.success(this.isEditRole ? '更新成功' : '添加成功')
          this.roleFormVisible = false
          this.loadRoles()
        } else {
          this.$message.error(response.data.message)
        }
      })
    },
    deleteRole(role) {
      this.$confirm('确定要删除该角色吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$axios.delete(this.$baseUrl + '/user/role/' + role.id).then(response => {
          if (response.data.code === 200) {
            this.$message.success('删除成功')
            this.loadRoles()
          } else {
            this.$message.error(response.data.message)
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
}
</style>
