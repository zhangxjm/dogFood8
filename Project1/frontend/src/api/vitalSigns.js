import request from '@/utils/request'

export const getVitalSigns = (params) => {
  return request({
    url: '/vital-signs',
    method: 'get',
    params
  })
}

export const getVitalSign = (id) => {
  return request({
    url: `/vital-signs/${id}`,
    method: 'get'
  })
}

export const getPatientVitalSigns = (patientId) => {
  return request({
    url: `/vital-signs/patient/${patientId}`,
    method: 'get'
  })
}

export const getLatestVitalSigns = (patientId) => {
  return request({
    url: `/vital-signs/patient/${patientId}/latest`,
    method: 'get'
  })
}

export const createVitalSigns = (data) => {
  return request({
    url: '/vital-signs',
    method: 'post',
    data
  })
}

export const updateVitalSigns = (id, data) => {
  return request({
    url: `/vital-signs/${id}`,
    method: 'put',
    data
  })
}

export const deleteVitalSigns = (id) => {
  return request({
    url: `/vital-signs/${id}`,
    method: 'delete'
  })
}

export const getVitalSignsTrend = (patientId, days) => {
  return request({
    url: `/vital-signs/patient/${patientId}/trend`,
    method: 'get',
    params: { days }
  })
}
