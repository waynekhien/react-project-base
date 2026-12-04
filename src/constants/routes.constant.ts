export const ROUTES = {
  HOME: '/',
  AUTH: '/auth',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  SETTINGS: '/settings',
} as const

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
