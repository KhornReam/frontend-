import api from './apiClient.js'

export async function getSubjects(params = {}) {
  const response = await api.get('/subjects', { params })
  return { data: response.data.data ?? response.data, fromApi: true }
}

export function createSubject(subject) {
  return api.post('/subjects', subject)
}

export function updateSubject(id, subject) {
  return api.put(`/subjects/${id}`, subject)
}

export function deleteSubject(id) {
  return api.delete(`/subjects/${id}`)
}

export default api
