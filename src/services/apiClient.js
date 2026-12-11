import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { Accept: 'application/json' },
})

// Dashboard and sidebar both request the same summary lists on mount. Share
// simultaneous GETs so one navigation only produces one backend request per resource.
const pendingGets = new Map()
const requestGet = api.get.bind(api)
api.get = (url, config = {}) => {
  const key = JSON.stringify([
    url,
    config.params || null,
    sessionStorage.getItem('sms_access_token'),
  ])
  const pending = pendingGets.get(key)
  if (pending) return pending

  const request = requestGet(url, config).finally(() => pendingGets.delete(key))
  pendingGets.set(key, request)
  return request
}

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('sms_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Multiple page requests can fail together. Only emit one auth change
      // when the active session actually transitions to signed out.
      const hadSession = Boolean(sessionStorage.getItem('sms_access_token'))
      if (hadSession) {
        sessionStorage.removeItem('sms_access_token')
        sessionStorage.removeItem('dashboard-authenticated')
        sessionStorage.removeItem('sms_current_user')
        window.dispatchEvent(new CustomEvent('sms-auth-changed', { detail: null }))
      }
    }
    return Promise.reject(error)
  },
)

export default api
