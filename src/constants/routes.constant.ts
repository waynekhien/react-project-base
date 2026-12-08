export const ROUTES = {
  HOME: '/',
  AUTH: '/auth',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  SETTINGS: '/settings',
  ACCOUNT: '/account',
} as const

export const ROUTE_TITLES = {
  HOME: 'Trang chủ',
  SETTINGS: 'Cài đặt',
  ACCOUNT: 'Hồ sơ',
  LOGIN: 'Đăng nhập',
  REGISTER: 'Đăng ký',
  FORGOT_PASSWORD: 'Quên mật khẩu',
  NOT_FOUND: 'Không tìm thấy trang',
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
