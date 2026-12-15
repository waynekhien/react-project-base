import { PERMISSION_CODE } from './rbac.constant.ts'
import type { PermissionCode } from './rbac.constant.ts'

export const ROUTES = {
  HOME: '/',
  USERS: '/users',
  ROLES: '/roles',
  AUTH: '/auth',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  OAUTH_CALLBACK: '/auth/oauth/callback',
  SETTINGS: '/settings',
  ACCOUNT: '/account',
} as const

export const ROUTE_TITLE_KEYS = {
  HOME: 'routes.home',
  USERS: 'routes.users',
  ROLES: 'routes.roles',
  SETTINGS: 'routes.settings',
  ACCOUNT: 'routes.account',
  LOGIN: 'routes.login',
  REGISTER: 'routes.register',
  FORGOT_PASSWORD: 'routes.forgotPassword',
  OAUTH_CALLBACK: 'routes.oauthCallback',
  NOT_FOUND: 'routes.notFound',
} as const

export type RouteTitleKey = (typeof ROUTE_TITLE_KEYS)[keyof typeof ROUTE_TITLE_KEYS]

export const ROUTE_REQUIRED_PERMISSIONS = {
  USERS: [PERMISSION_CODE.USERS_READ],
  ROLES: [PERMISSION_CODE.ROLES_READ],
} as const satisfies Record<string, readonly PermissionCode[]>

export interface RouteRedirect {
  from: string
  to: string
}

export const AUTH_ROUTE_REDIRECTS: RouteRedirect[] = [
  { from: ROUTES.AUTH, to: ROUTES.LOGIN },
  { from: '/login', to: ROUTES.LOGIN },
  { from: '/register', to: ROUTES.REGISTER },
  { from: '/forgot-password', to: ROUTES.FORGOT_PASSWORD },
]
