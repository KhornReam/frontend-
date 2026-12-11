import api from './apiClient.js'


export function getClasses() {
  return api.get('/classes').then((response) => ({
    ...response,
    data: response.data.data ?? response.data,
  }))
}

export function createClass(schoolClass) {
  return api.post('/classes', schoolClass)
}

export function updateClass(id, schoolClass) {
  return api.put(`/classes/${id}`, schoolClass)
}

export function deleteClass(id) {
  return api.delete(`/classes/${id}`)
}

