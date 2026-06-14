import Vue from 'vue'
import VueRouter from 'vue-router'
import Login from '../views/Login.vue'
import MainLayout from '../views/MainLayout.vue'
import Dashboard from '../views/Dashboard.vue'
import WellMonitor from '../views/WellMonitor.vue'
import ProductionData from '../views/ProductionData.vue'
import AlarmCenter from '../views/AlarmCenter.vue'
import DeviceControl from '../views/DeviceControl.vue'
import AnalysisReport from '../views/AnalysisReport.vue'
import EnergyAnalysis from '../views/EnergyAnalysis.vue'
import UserManagement from '../views/UserManagement.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { title: '系统总览' }
      },
      {
        path: 'well-monitor',
        name: 'WellMonitor',
        component: WellMonitor,
        meta: { title: '油井监控' }
      },
      {
        path: 'production-data',
        name: 'ProductionData',
        component: ProductionData,
        meta: { title: '生产数据' }
      },
      {
        path: 'alarm-center',
        name: 'AlarmCenter',
        component: AlarmCenter,
        meta: { title: '报警中心' }
      },
      {
        path: 'device-control',
        name: 'DeviceControl',
        component: DeviceControl,
        meta: { title: '设备控制' }
      },
      {
        path: 'analysis-report',
        name: 'AnalysisReport',
        component: AnalysisReport,
        meta: { title: '分析报表' }
      },
      {
        path: 'energy-analysis',
        name: 'EnergyAnalysis',
        component: EnergyAnalysis,
        meta: { title: '能耗分析' }
      },
      {
        path: 'user-management',
        name: 'UserManagement',
        component: UserManagement,
        meta: { title: '用户管理' }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path === '/login') {
    next()
  } else {
    if (!token) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router
