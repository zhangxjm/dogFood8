import request from '@/utils/request'

export const getDashboardStatistics = () => {
  return request({
    url: '/statistics/dashboard',
    method: 'get'
  })
}

export const getDoctorWorkload = (doctorId, params) => {
  return request({
    url: `/statistics/doctor-workload/${doctorId}`,
    method: 'get',
    params
  })
}

export const getAllDoctorsWorkload = (params) => {
  return request({
    url: '/statistics/doctors-workload',
    method: 'get',
    params
  })
}
