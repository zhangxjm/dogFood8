import request from '@/utils/request'

export const getFollowUps = (params) => {
  return request({
    url: '/follow-ups',
    method: 'get',
    params
  })
}

export const getFollowUp = (id) => {
  return request({
    url: `/follow-ups/${id}`,
    method: 'get'
  })
}

export const getPatientFollowUps = (patientId) => {
  return request({
    url: `/follow-ups/patient/${patientId}`,
    method: 'get'
  })
}

export const createFollowUp = (data) => {
  return request({
    url: '/follow-ups',
    method: 'post',
    data
  })
}

export const updateFollowUp = (id, data) => {
  return request({
    url: `/follow-ups/${id}`,
    method: 'put',
    data
  })
}

export const deleteFollowUp = (id) => {
  return request({
    url: `/follow-ups/${id}`,
    method: 'delete'
  })
}

export const getUpcomingFollowUps = (days) => {
  return request({
    url: '/follow-ups/upcoming',
    method: 'get',
    params: { days }
  })
}

export const getFollowUpStatistics = () => {
  return request({
    url: '/follow-ups/statistics',
    method: 'get'
  })
}
