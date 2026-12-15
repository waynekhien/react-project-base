export interface PermissionItem {
  id: string
  code: string
  name: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export interface RoleItem {
  id: string
  code: string
  name: string
  description: string | null
  isSystem: boolean
  permissions: string[]
  createdAt: string
  updatedAt: string
}

export interface CreateRolePayload {
  code: string
  name: string
  description?: string | null
  permissionCodes?: string[]
}

export interface UpdateRolePayload {
  name?: string
  description?: string | null
  permissionCodes?: string[]
}

export interface UpdateRoleVariables {
  id: string
  payload: UpdateRolePayload
}

export interface PermissionModuleGroup {
  moduleKey: string
  permissions: PermissionItem[]
}
