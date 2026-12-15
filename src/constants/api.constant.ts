import type { OAuthProvider } from '../types/auth.type.ts'

export const HTTP_HEADER = {
  ACCEPT_LANGUAGE: 'Accept-Language',
  AUTHORIZATION: 'Authorization',
  CONTENT_TYPE: 'Content-Type',
  REQUESTED_WITH: 'X-Requested-With',
} as const

export const HTTP_AUTH_SCHEME = {
  BEARER: 'Bearer',
} as const

export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const

export const HTTP_CLIENT_CONFIG = {
  TIMEOUT_MS: 15_000,
  JSON_CONTENT_TYPE: 'application/json',
  CSRF_HEADER_VALUE: 'XMLHttpRequest',
} as const

const AUTH_OAUTH_BASE_PATH = '/auth/oauth'
const ADMIN_ROLES_BASE_PATH = '/admin/roles'

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    LOGOUT_ALL: '/auth/logout-all',
    CHANGE_PASSWORD: '/auth/change-password',
    SET_PASSWORD: '/auth/set-password',
    ME: '/auth/me',
    OAUTH_PROVIDERS: `${AUTH_OAUTH_BASE_PATH}/providers`,
    OAUTH_EXCHANGE: `${AUTH_OAUTH_BASE_PATH}/exchange`,
    OAUTH_ACCOUNTS: `${AUTH_OAUTH_BASE_PATH}/accounts`,
  },
  ADMIN: {
    ROLES: ADMIN_ROLES_BASE_PATH,
    PERMISSIONS: `${ADMIN_ROLES_BASE_PATH}/permissions`,
  },
} as const

export function getAdminRoleEndpoint(roleId: string): string {
  return `${ADMIN_ROLES_BASE_PATH}/${roleId}`
}

export function getOAuthStartEndpoint(provider: OAuthProvider): string {
  return `${AUTH_OAUTH_BASE_PATH}/${provider}`
}

export function getOAuthLinkEndpoint(provider: OAuthProvider): string {
  return `${AUTH_OAUTH_BASE_PATH}/${provider}/link`
}

export function getOAuthUnlinkEndpoint(provider: OAuthProvider): string {
  return `${AUTH_OAUTH_BASE_PATH}/${provider}`
}

// Các endpoint công khai không cần gắn Authorization header
export const AUTH_PUBLIC_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.REGISTER,
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGOUT,
  API_ENDPOINTS.AUTH.OAUTH_PROVIDERS,
  API_ENDPOINTS.AUTH.OAUTH_EXCHANGE,
]

// Các endpoint không tự kích hoạt luồng refresh token khi nhận 401
export const AUTH_REFRESH_EXCLUDED_ENDPOINTS: readonly string[] = [...AUTH_PUBLIC_ENDPOINTS]
