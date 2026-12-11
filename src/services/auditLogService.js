import api from './apiClient.js'

export async function getAuditLogs(params = {}) {
  const response = await api.get('/audit-logs', { params })
  return { data: response.data.data ?? response.data, fromApi: true }
}

export function recordAuditLog(entry) {
  return api.post('/audit-logs', entry).catch(() => null)
}

export function deleteAuditLog(id) {
  return api.delete(`/audit-logs/${id}`)
}

export function clearAuditLogs(days = 0) {
  return api.post('/audit-logs/clear', { days })
}
