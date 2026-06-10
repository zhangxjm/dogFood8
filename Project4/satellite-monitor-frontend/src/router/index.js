import Vue from 'vue'
import VueRouter from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import SatelliteMonitor from '../views/SatelliteMonitor.vue'
import FaultDiagnosis from '../views/FaultDiagnosis.vue'
import CommandCenter from '../views/CommandCenter.vue'
import DataTrace from '../views/DataTrace.vue'
import StationManage from '../views/StationManage.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { title: '首页仪表板' }
  },
  {
    path: '/satellite-monitor',
    name: 'SatelliteMonitor',
    component: SatelliteMonitor,
    meta: { title: '卫星实时监控' }
  },
  {
    path: '/fault-diagnosis',
    name: 'FaultDiagnosis',
    component: FaultDiagnosis,
    meta: { title: '故障诊断' }
  },
  {
    path: '/command-center',
    name: 'CommandCenter',
    component: CommandCenter,
    meta: { title: '指令中心' }
  },
  {
    path: '/data-trace',
    name: 'DataTrace',
    component: DataTrace,
    meta: { title: '数据溯源' }
  },
  {
    path: '/station-manage',
    name: 'StationManage',
    component: StationManage,
    meta: { title: '测控站管理' }
  }
]

const router = new VueRouter({
  mode: 'history',
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - 卫星监控系统'
  }
  next()
})

export default router
