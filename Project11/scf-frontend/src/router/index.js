import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue')
  },
  {
    path: '/enterprise',
    name: 'Enterprise',
    component: () => import('@/views/Enterprise.vue')
  },
  {
    path: '/receivable',
    name: 'Receivable',
    component: () => import('@/views/Receivable.vue')
  },
  {
    path: '/order',
    name: 'Order',
    component: () => import('@/views/Order.vue')
  },
  {
    path: '/financing',
    name: 'Financing',
    component: () => import('@/views/Financing.vue')
  },
  {
    path: '/logistics',
    name: 'Logistics',
    component: () => import('@/views/Logistics.vue')
  },
  {
    path: '/risk',
    name: 'Risk',
    component: () => import('@/views/Risk.vue')
  },
  {
    path: '/asset',
    name: 'Asset',
    component: () => import('@/views/Asset.vue')
  },
  {
    path: '/fund-flow',
    name: 'FundFlow',
    component: () => import('@/views/FundFlow.vue')
  },
  {
    path: '/monitor',
    name: 'Monitor',
    component: () => import('@/views/Monitor.vue')
  },
  {
    path: '/audit',
    name: 'Audit',
    component: () => import('@/views/Audit.vue')
  }
]

const router = new VueRouter({
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
