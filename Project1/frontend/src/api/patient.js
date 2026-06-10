import request from '@/utils/request'

export const getPatients = (params) => {
  return request({
    url: '/patients',
    method: 'get',
    params
  })
}

export const getPatient = (id) => {
  return request({
    url: `/patients/${id}`,
    method: 'get'
  })
}

export const createPatient = (data) => {
  return request({
    url: '/patients',
    method: 'post',
    data
  })
}

export const updatePatient = (id, data) => {
  return request({
    url: `/patients/${id}`,
    method: 'put',
    data
  })
}

export const deletePatient = (id) => {
  return request({
    url: `/patients/${id}`,
    method: 'delete'
  })
}

export const getPatientStatistics = () => {
  return request({
    url: '/patients/statistics',
    method: 'get'
  })
}
