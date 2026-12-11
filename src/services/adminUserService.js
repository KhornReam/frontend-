import api from './apiClient.js'

export async function getAdminUsers(params = {}) {
  const response = await api.get('/users', { params })
  return { data: response.data.data ?? response.data, meta: response.data.meta }
}

export function createAdminUser(user) {
  return api.post('/users', user)
}

export function updateAdminUser(id, user) {
  return api.put(`/users/${id}`, user)
}

export function deleteAdminUser(id) {
  return api.delete(`/users/${id}`)
}

export function toggleAdminUserStatus(id) {
  return api.patch(`/users/${id}/status`)
}
