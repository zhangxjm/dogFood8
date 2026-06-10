import request from '@/utils/request'

export const getDoctors = (params) => {
  return request({
    url: '/doctors',
    method: 'get',
    params
  })
}

export const getDoctor = (id) => {
  return request({
    url: `/doctors/${id}`,
    method: 'get'
  })
}

export const createDoctor = (data) => {
  return request({
    url: '/doctors',
    method: 'post',
    data
  })
}

export const updateDoctor = (id, data) => {
  return request({
    url: `/doctors/${id}`,
    method: 'put',
    data
  })
}

export const deleteDoctor = (id) => {
  return request({
    url: `/doctors/${id}`,
    method: 'delete'
  })
}

export const getActiveDoctors = () => {
  return request({
    url: '/doctors/active',
    method: 'get'
  })
}
