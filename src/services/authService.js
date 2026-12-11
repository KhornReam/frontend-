import api from './apiClient.js'
import { applyServerRolePermissions, hasPermission } from './permissionService.js'

const AUTH_KEY = 'dashboard-authenticated'
const USER_KEY = 'sms_current_user'
const TOKEN_KEY = 'sms_access_token'

localStorage.removeItem('sms_user_accounts_v2')

export function getCurrentUser() {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? normalizeUser(JSON.parse(raw)) : null
  } catch {
    sessionStorage.removeItem(USER_KEY)
    return null
  }
}

function normalizeUser(user) {
  if (!user || typeof user !== 'object') return null

  const name = typeof user.name === 'string' && user.name.trim() ? user.name.trim() : 'User'
  const role = ['admin', 'teacher', 'student'].includes(user.role) ? user.role : 'student'
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return {
    ...user,
    name,
    role,
    roleLabel: user.roleLabel || { admin: 'Administrator', teacher: 'Teacher', student: 'Student' }[role],
    avatar: user.avatar || initials || 'US',
  }
}

function setCurrentUser(user, token) {
  const normalizedUser = normalizeUser(user)
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(USER_KEY, JSON.stringify(normalizedUser))
  sessionStorage.setItem(AUTH_KEY, 'true')
  window.dispatchEvent(new CustomEvent('sms-auth-changed', { detail: normalizedUser }))
}

export async function login(email, password) {
  try {
    const response = await api.post('/auth/login', {
      email: (email || '').trim(),
      password: password || '',
    })
    setCurrentUser(response.data.user, response.data.token)
    applyServerRolePermissions(response.data.role_permissions)
    sessionStorage.removeItem('sms_login_retry_at')
    return { success: true, user: response.data.user }
  } catch (error) {
    const retryAfter = parseRetryAfter(error.response?.headers?.['retry-after'])
    return {
      success: false,
      message: error.response?.data?.message || 'Invalid email or password.',
      status: error.response?.status,
      retryAfter: error.response?.status === 429 ? retryAfter || 60 : 0,
    }
  }
}

function parseRetryAfter(value) {
  if (!value) return 0
  const seconds = Number(value)
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds))

  const retryDate = Date.parse(value)
  return Number.isNaN(retryDate) ? 0 : Math.max(0, Math.ceil((retryDate - Date.now()) / 1000))
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } catch {
    // Clear the local token even when the server is unreachable.
  }
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem(USER_KEY)
  localStorage.removeItem(USER_KEY)
  window.dispatchEvent(new CustomEvent('sms-auth-changed', { detail: null }))
}

export function isAuthenticated() {
  return Boolean(sessionStorage.getItem(TOKEN_KEY))
}

export function isAdmin() {
  return getCurrentUser()?.role === 'admin'
}

export function isTeacher() {
  return getCurrentUser()?.role === 'teacher'
}

export function isStudent() {
  return getCurrentUser()?.role === 'student'
}

export function userCan(permissionKey) {
  const user = getCurrentUser()
  return Boolean(user && hasPermission(user.role, permissionKey))
}
