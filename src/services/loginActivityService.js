import api from './apiClient.js'

export async function getServerLoginActivity() {
  const response = await api.get('/login-activity')
  return response.data.data ?? response.data
}

export function clearServerLoginActivity() {
  return api.delete('/login-activity')
}

export async function getUnreadServerLoginAlerts() {
  const response = await api.get('/login-activity/alerts')
  return response.data
}

export function markServerLoginAlertsRead() {
  return api.post('/login-activity/alerts/read')
}
