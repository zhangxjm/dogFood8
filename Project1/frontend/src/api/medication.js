import request from '@/utils/request'

export const getMedications = (params) => {
  return request({
    url: '/medications',
    method: 'get',
    params
  })
}

export const getMedication = (id) => {
  return request({
    url: `/medications/${id}`,
    method: 'get'
  })
}

export const getPatientMedications = (patientId) => {
  return request({
    url: `/medications/patient/${patientId}`,
    method: 'get'
  })
}

export const getActiveMedications = (patientId) => {
  return request({
    url: `/medications/patient/${patientId}/active`,
    method: 'get'
  })
}

export const createMedication = (data) => {
  return request({
    url: '/medications',
    method: 'post',
    data
  })
}

export const updateMedication = (id, data) => {
  return request({
    url: `/medications/${id}`,
    method: 'put',
    data
  })
}

export const deleteMedication = (id) => {
  return request({
    url: `/medications/${id}`,
    method: 'delete'
  })
}
