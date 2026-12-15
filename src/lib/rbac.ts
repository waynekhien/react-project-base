import type { TFunction } from 'i18next'
import type { I18N_NAMESPACES } from '../constants/i18n.constant.ts'
import {
  FALLBACK_PERMISSION_MODULE,
  PERMISSION_CODE_SEPARATOR,
  PERMISSION_MODULE_LABEL_KEYS,
  PERMISSION_MODULE_ORDER,
  PermissionMatchMode,
  SYSTEM_ROLE,
} from '../constants/rbac.constant.ts'
import type { KnownPermissionModuleKey } from '../constants/rbac.constant.ts'
import type { PermissionItem, PermissionModuleGroup, RoleItem } from '../types/role.type.ts'

export type RolesTranslator = TFunction<typeof I18N_NAMESPACES.ROLES>

export interface PermissionCodeModuleGroup {
  moduleKey: string
  permissionCodes: string[]
}

export interface RbacSubject {
  roles?: readonly string[]
  permissions?: readonly string[]
}

export interface RbacAccessRequirements {
  requiredRoles?: readonly string[]
  requiredPermissions?: readonly string[]
  matchMode?: PermissionMatchMode
}

export function hasRole(userRoles: readonly string[] | undefined, roleCode: string): boolean {
  if (!userRoles || userRoles.length === 0) {
    return false
  }

  return userRoles.includes(roleCode)
}

export function hasAnyRole(
  userRoles: readonly string[] | undefined,
  requiredRoles: readonly string[],
): boolean {
  if (!userRoles || userRoles.length === 0 || requiredRoles.length === 0) {
    return false
  }

  return requiredRoles.some((roleCode) => userRoles.includes(roleCode))
}

export function hasPermission(
  userPermissions: readonly string[] | undefined,
  permissionCode: string,
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false
  }

  return userPermissions.includes(permissionCode)
}

export function hasAllPermissions(
  userPermissions: readonly string[] | undefined,
  requiredPermissions: readonly string[],
): boolean {
  if (requiredPermissions.length === 0) {
    return true
  }

  if (!userPermissions || userPermissions.length === 0) {
    return false
  }

  return requiredPermissions.every((permissionCode) => userPermissions.includes(permissionCode))
}

export function hasAnyPermission(
  userPermissions: readonly string[] | undefined,
  requiredPermissions: readonly string[],
): boolean {
  if (!userPermissions || userPermissions.length === 0 || requiredPermissions.length === 0) {
    return false
  }

  return requiredPermissions.some((permissionCode) => userPermissions.includes(permissionCode))
}

// Đánh giá tổng hợp quyền truy cập khớp ngữ nghĩa RbacGuard (Roles OR, Permissions AND/ANY)
export function canAccessByRbac(
  subject: RbacSubject | null | undefined,
  requirements: RbacAccessRequirements,
): boolean {
  const { requiredRoles, requiredPermissions, matchMode = PermissionMatchMode.ALL } = requirements
  const hasRoleRequirement = Boolean(requiredRoles && requiredRoles.length > 0)
  const hasPermissionRequirement = Boolean(requiredPermissions && requiredPermissions.length > 0)

  if (!hasRoleRequirement && !hasPermissionRequirement) {
    return true
  }

  if (!subject) {
    return false
  }

  if (requiredRoles && requiredRoles.length > 0 && !hasAnyRole(subject.roles, requiredRoles)) {
    return false
  }

  if (requiredPermissions && requiredPermissions.length > 0) {
    const isPermissionSatisfied =
      matchMode === PermissionMatchMode.ANY
        ? hasAnyPermission(subject.permissions, requiredPermissions)
        : hasAllPermissions(subject.permissions, requiredPermissions)

    if (!isPermissionSatisfied) {
      return false
    }
  }

  return true
}

export function isProtectedAdminRole(role: Pick<RoleItem, 'code'>): boolean {
  return role.code === SYSTEM_ROLE.ADMIN
}

export function isDefaultUserRole(role: Pick<RoleItem, 'code'>): boolean {
  return role.code === SYSTEM_ROLE.USER
}

export function canDeleteRole(role: Pick<RoleItem, 'isSystem'>): boolean {
  return !role.isSystem
}

export function canEditRolePermissions(role: Pick<RoleItem, 'code'>): boolean {
  return !isProtectedAdminRole(role)
}

function isKnownPermissionModuleKey(value: string): value is KnownPermissionModuleKey {
  return Object.prototype.hasOwnProperty.call(PERMISSION_MODULE_LABEL_KEYS, value)
}

// Trả về nhãn nhóm quyền đa ngôn ngữ, tự fallback viết hoa chữ đầu cho module mới từ BE
export function getPermissionModuleLabel(
  moduleKey: string,
  translateRoles: RolesTranslator,
): string {
  if (isKnownPermissionModuleKey(moduleKey)) {
    return translateRoles(PERMISSION_MODULE_LABEL_KEYS[moduleKey])
  }

  return moduleKey
    .split(/[_-]+/)
    .filter((segment) => segment.length > 0)
    .map((segment) => `${segment.charAt(0).toUpperCase()}${segment.slice(1)}`)
    .join(' ')
}

// Tách tên nhóm module từ mã quyền định dạng <module>.<action>
export function extractPermissionModule(permissionCode: string): string {
  const separatorIndex = permissionCode.indexOf(PERMISSION_CODE_SEPARATOR)
  if (separatorIndex <= 0) {
    return FALLBACK_PERMISSION_MODULE
  }

  const moduleKey = permissionCode.slice(0, separatorIndex).trim().toLowerCase()
  return moduleKey.length > 0 ? moduleKey : FALLBACK_PERMISSION_MODULE
}

function comparePermissionModuleKeys(firstKey: string, secondKey: string): number {
  if (firstKey === secondKey) {
    return 0
  }

  if (firstKey === FALLBACK_PERMISSION_MODULE) {
    return 1
  }

  if (secondKey === FALLBACK_PERMISSION_MODULE) {
    return -1
  }

  const firstPriority = PERMISSION_MODULE_ORDER.indexOf(firstKey)
  const secondPriority = PERMISSION_MODULE_ORDER.indexOf(secondKey)

  if (firstPriority !== -1 && secondPriority !== -1) {
    return firstPriority - secondPriority
  }

  if (firstPriority !== -1) {
    return -1
  }

  if (secondPriority !== -1) {
    return 1
  }

  return firstKey.localeCompare(secondKey)
}

// Gom nhóm danh mục quyền động theo tiền tố module để tự thích ứng khi BE bổ sung quyền mới
export function groupPermissionsByModule(
  permissions: readonly PermissionItem[],
): PermissionModuleGroup[] {
  const groupMap = new Map<string, PermissionItem[]>()

  for (const permission of permissions) {
    const moduleKey = extractPermissionModule(permission.code)
    const existingGroup = groupMap.get(moduleKey)

    if (existingGroup) {
      existingGroup.push(permission)
    } else {
      groupMap.set(moduleKey, [permission])
    }
  }

  return [...groupMap.entries()]
    .sort(([firstKey], [secondKey]) => comparePermissionModuleKeys(firstKey, secondKey))
    .map(([moduleKey, items]) => ({
      moduleKey,
      permissions: [...items].sort((firstItem, secondItem) =>
        firstItem.code.localeCompare(secondItem.code),
      ),
    }))
}

// Gom nhóm danh sách mã quyền thuần (dùng cho tóm tắt bảng và fallback khi không có permissions.read)
export function groupPermissionCodesByModule(
  permissionCodes: readonly string[],
): PermissionCodeModuleGroup[] {
  const groupMap = new Map<string, string[]>()

  for (const code of permissionCodes) {
    const moduleKey = extractPermissionModule(code)
    const existingGroup = groupMap.get(moduleKey)

    if (existingGroup) {
      existingGroup.push(code)
    } else {
      groupMap.set(moduleKey, [code])
    }
  }

  return [...groupMap.entries()]
    .sort(([firstKey], [secondKey]) => comparePermissionModuleKeys(firstKey, secondKey))
    .map(([moduleKey, codes]) => ({
      moduleKey,
      permissionCodes: [...new Set(codes)].sort((firstCode, secondCode) =>
        firstCode.localeCompare(secondCode),
      ),
    }))
}
