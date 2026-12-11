import api from './apiClient.js'
import { toServerRolePermissions } from './permissionService.js'

export async function fetchRolePermissions() {
  const response = await api.get('/role-permissions')
  return response.data
}

export async function updateRolePermissions(permissions) {
  const response = await api.put('/role-permissions', toServerRolePermissions(permissions))
  return response.data
}
