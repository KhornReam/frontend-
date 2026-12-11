import api from './apiClient.js'

export function getTodayString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export async function getAttendances(params = {}) {
  const response = await api.get('/attendances', { params })
  return { data: response.data.data ?? response.data, fromApi: true }
}

export function createAttendance(attendance) {
  return api.post('/attendances', attendance)
}

export function updateAttendance(id, attendance) {
  return api.put(`/attendances/${id}`, attendance)
}

export function deleteAttendance(id) {
  return api.delete(`/attendances/${id}`)
}

export function batchSaveAttendance(records) {
  return api.post('/attendances/batch', { records })
}
