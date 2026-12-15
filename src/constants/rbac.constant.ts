import { FILTER_QUERY_KEY } from './filter.constant.ts'

export const PERMISSION_CODE = {
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  ROLES_READ: 'roles.read',
  ROLES_CREATE: 'roles.create',
  ROLES_UPDATE: 'roles.update',
  ROLES_DELETE: 'roles.delete',
  PERMISSIONS_READ: 'permissions.read',
} as const

export type PermissionCode = (typeof PERMISSION_CODE)[keyof typeof PERMISSION_CODE]

export const SYSTEM_ROLE = {
  ADMIN: 'admin',
  USER: 'user',
} as const

export type SystemRoleCode = (typeof SYSTEM_ROLE)[keyof typeof SYSTEM_ROLE]

export const ROLE_FIELD_LIMITS = {
  CODE_MAX_LENGTH: 50,
  NAME_MAX_LENGTH: 100,
} as const

export const ROLE_PATTERNS = {
  CODE: /^[a-z][a-z0-9_-]*$/,
} as const

export const ROLE_ERROR_CODES = {
  RESOURCE_FORBIDDEN: 'resource_forbidden',
  ROLE_NOT_FOUND: 'role_not_found',
  ROLE_ALREADY_EXISTS: 'role_already_exists',
  SYSTEM_ROLE_PROTECTED: 'system_role_protected',
  PERMISSION_NOT_FOUND: 'permission_not_found',
} as const

export type RoleErrorCode = (typeof ROLE_ERROR_CODES)[keyof typeof ROLE_ERROR_CODES]

export const RoleFilterType = {
  ALL: 'all',
  SYSTEM: 'system',
  CUSTOM: 'custom',
} as const

export type RoleFilterType = (typeof RoleFilterType)[keyof typeof RoleFilterType]

export const PermissionMatchMode = {
  ALL: 'all',
  ANY: 'any',
} as const

export type PermissionMatchMode = (typeof PermissionMatchMode)[keyof typeof PermissionMatchMode]

export const PERMISSION_CODE_SEPARATOR = '.'
export const FALLBACK_PERMISSION_MODULE = 'other'
export const PERMISSION_MODULE_ORDER: readonly string[] = ['users', 'roles', 'permissions']

export const PERMISSION_MODULE_LABEL_KEYS = {
  users: 'permissions.modules.users',
  roles: 'permissions.modules.roles',
  permissions: 'permissions.modules.permissions',
  other: 'permissions.modules.other',
} as const

export type KnownPermissionModuleKey = keyof typeof PERMISSION_MODULE_LABEL_KEYS
export type PermissionModuleLabelKey =
  (typeof PERMISSION_MODULE_LABEL_KEYS)[KnownPermissionModuleKey]

export const ROLE_FILTER_QUERY_KEYS = {
  SEARCH: FILTER_QUERY_KEY.SEARCH,
  TYPE: 'type',
} as const

export const ROLE_FILTER_TYPE_LIST = [
  RoleFilterType.ALL,
  RoleFilterType.SYSTEM,
  RoleFilterType.CUSTOM,
] as const

export const RoleFormMode = {
  CREATE: 'create',
  EDIT: 'edit',
} as const

export type RoleFormMode = (typeof RoleFormMode)[keyof typeof RoleFormMode]

export const ROLE_FORM_ID = 'role-management-form'

export const ROLE_UI_CONFIG = {
  TABLE_PAGE_SIZE: 10,
  DETAIL_DRAWER_SIZE: 'min(560px, 100vw)',
  FORM_DRAWER_SIZE: 'min(680px, 100vw)',
  DESCRIPTION_TEXTAREA_ROWS: 3,
} as const

export const ROLE_QUERY_STALE_TIME_MS = {
  ROLES: 60 * 1000,
  PERMISSIONS: 5 * 60 * 1000,
} as const
