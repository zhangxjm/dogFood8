import request from '@/utils/request'

export const getSchedules = (params) => {
  return request({
    url: '/schedules',
    method: 'get',
    params
  })
}

export const getSchedule = (id) => {
  return request({
    url: `/schedules/${id}`,
    method: 'get'
  })
}

export const createSchedule = (data) => {
  return request({
    url: '/schedules',
    method: 'post',
    data
  })
}

export const updateSchedule = (id, data) => {
  return request({
    url: `/schedules/${id}`,
    method: 'put',
    data
  })
}

export const deleteSchedule = (id) => {
  return request({
    url: `/schedules/${id}`,
    method: 'delete'
  })
}
