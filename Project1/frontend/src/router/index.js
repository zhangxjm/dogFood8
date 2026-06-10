import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue')
  },
  {
    path: '/patients',
    name: 'Patients',
    component: () => import('@/views/Patients.vue')
  },
  {
    path: '/patients/:id',
    name: 'PatientDetail',
    component: () => import('@/views/PatientDetail.vue')
  },
  {
    path: '/doctors',
    name: 'Doctors',
    component: () => import('@/views/Doctors.vue')
  },
  {
    path: '/follow-ups',
    name: 'FollowUps',
    component: () => import('@/views/FollowUps.vue')
  },
  {
    path: '/medications',
    name: 'Medications',
    component: () => import('@/views/Medications.vue')
  },
  {
    path: '/vital-signs',
    name: 'VitalSigns',
    component: () => import('@/views/VitalSigns.vue')
  },
  {
    path: '/schedules',
    name: 'Schedules',
    component: () => import('@/views/Schedules.vue')
  },
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('@/views/Appointments.vue')
  },
  {
    path: '/workload',
    name: 'Workload',
    component: () => import('@/views/Workload.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
