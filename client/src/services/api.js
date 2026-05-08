import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const signup = (data) => API.post('/auth/signup', data)
export const login  = (data) => API.post('/auth/login', data)
export const changePassword = (data) => API.put('/auth/change-password', data)

export const getAdminStats  = ()       => API.get('/admin/stats')
export const getAllUsers  = ()       => API.get('/admin/users')
export const getAllStores = ()       => API.get('/admin/stores')
export const getAllRatings= ()       => API.get('/admin/ratings')
export const createStore = (data)   => API.post('/admin/stores', data)
export const createUser  = (data)   => API.post('/admin/users', data)
export const deleteUser  = (id)     => API.delete(`/admin/users/${id}`)
export const deleteStore = (id)     => API.delete(`/admin/stores/${id}`)
export const getUserById = (id)     => API.get(`/admin/users/${id}`)

export const getStores     = (params) => API.get('/user/stores', { params })
export const submitRating  = (data)   => API.post('/user/ratings', data)
export const updateRating  = (id, data) => API.put(`/user/ratings/${id}`, data)

export const getMyStore      = () => API.get('/owner/store')
export const getStoreRatings = () => API.get('/owner/ratings')

export default API
