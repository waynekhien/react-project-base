import type { Path } from 'react-hook-form'
import type { ErrorCodeFieldTarget } from '../lib/apply-server-form-errors.ts'
import type { LoginFormValues, RegisterFormValues } from '../schemas/auth.schema.ts'
import { AUTH_ERROR_CODES } from './auth-validation.constant.ts'
import { ROUTES } from './routes.constant.ts'

export const AUTH_TOKEN_STORAGE_KEYS = {
  ACCESS_TOKEN: 'react-project-base:access-token',
  REFRESH_TOKEN: 'react-project-base:refresh-token',
} as const

export const AUTH_SESSION_COPY = {
  VERIFY_FAILED_TITLE: 'Không thể xác thực phiên đăng nhập',
  VERIFY_FAILED_SUBTITLE: 'Vui lòng kiểm tra kết nối mạng và thử lại.',
  RETRY_BUTTON: 'Thử lại',
  LOGOUT_BUTTON: 'Đăng xuất',
  LOGOUT_SUCCESS_MESSAGE: 'Đăng xuất thành công',
  LOGOUT_ALL_SUCCESS_MESSAGE: 'Đã đăng xuất khỏi tất cả thiết bị',
  LOGOUT_LOCAL_FALLBACK_MESSAGE:
    'Đã đăng xuất khỏi thiết bị này, nhưng chưa thể đồng bộ với máy chủ.',
} as const

const SHARED_AUTH_FIELD_COPY = {
  EMAIL_LABEL: 'Email',
  EMAIL_PLACEHOLDER: 'name@example.com',
  PASSWORD_LABEL: 'Mật khẩu',
  PASSWORD_PLACEHOLDER: 'Nhập mật khẩu',
} as const

export const AUTH_LOGIN_COPY = {
  SUBTITLE: 'Nhập email và mật khẩu để truy cập hệ thống.',
  EMAIL_LABEL: SHARED_AUTH_FIELD_COPY.EMAIL_LABEL,
  EMAIL_PLACEHOLDER: SHARED_AUTH_FIELD_COPY.EMAIL_PLACEHOLDER,
  PASSWORD_LABEL: SHARED_AUTH_FIELD_COPY.PASSWORD_LABEL,
  PASSWORD_PLACEHOLDER: SHARED_AUTH_FIELD_COPY.PASSWORD_PLACEHOLDER,
  FORGOT_PASSWORD_LINK: 'Quên mật khẩu?',
  SUBMIT_BUTTON: 'Đăng nhập',
  REGISTER_PROMPT: 'Chưa có tài khoản?',
  REGISTER_LINK: 'Đăng ký ngay',
} as const

export const AUTH_LOGIN_FIELD_IDS = {
  EMAIL: 'login-email',
  PASSWORD: 'login-password',
} as const

export const DEFAULT_LOGIN_VALUES: LoginFormValues = {
  email: '',
  password: '',
}

export const LOGIN_FORM_FIELDS: readonly Path<LoginFormValues>[] = ['email', 'password']

export const LOGIN_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<LoginFormValues>>
> = {
  [AUTH_ERROR_CODES.INVALID_CREDENTIALS]: ['email', 'password'],
}

export const AUTH_FORGOT_PASSWORD_COPY = {
  SUBTITLE: 'Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.',
  EMAIL_LABEL: SHARED_AUTH_FIELD_COPY.EMAIL_LABEL,
  EMAIL_PLACEHOLDER: SHARED_AUTH_FIELD_COPY.EMAIL_PLACEHOLDER,
  SUBMIT_BUTTON: 'Gửi yêu cầu đặt lại mật khẩu',
  BACK_TO_LOGIN_LINK: 'Quay lại đăng nhập',
} as const

export const AUTH_FORGOT_PASSWORD_FIELD_IDS = {
  EMAIL: 'forgot-password-email',
} as const

export const AUTH_REGISTER_COPY = {
  SUBTITLE: 'Tạo tài khoản mới để bắt đầu sử dụng hệ thống.',
  NAME_LABEL: 'Họ và tên',
  NAME_PLACEHOLDER: 'Nguyễn Văn A',
  EMAIL_LABEL: SHARED_AUTH_FIELD_COPY.EMAIL_LABEL,
  EMAIL_PLACEHOLDER: SHARED_AUTH_FIELD_COPY.EMAIL_PLACEHOLDER,
  PASSWORD_LABEL: SHARED_AUTH_FIELD_COPY.PASSWORD_LABEL,
  PASSWORD_PLACEHOLDER: SHARED_AUTH_FIELD_COPY.PASSWORD_PLACEHOLDER,
  CONFIRM_PASSWORD_LABEL: 'Xác nhận mật khẩu',
  CONFIRM_PASSWORD_PLACEHOLDER: 'Nhập lại mật khẩu',
  SUBMIT_BUTTON: 'Đăng ký',
  LOGIN_PROMPT: 'Đã có tài khoản?',
  LOGIN_LINK: 'Đăng nhập',
} as const

export const AUTH_REGISTER_FIELD_IDS = {
  NAME: 'register-name',
  EMAIL: 'register-email',
  PASSWORD: 'register-password',
  CONFIRM_PASSWORD: 'register-confirm-password',
} as const

export const DEFAULT_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export const REGISTER_FORM_FIELDS: readonly Path<RegisterFormValues>[] = ['name', 'email', 'password']

export const REGISTER_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<RegisterFormValues>>
> = {
  [AUTH_ERROR_CODES.USER_ALREADY_EXISTS]: 'email',
}

export const AUTH_SOCIAL_ICONS = {
  GOOGLE: '/icon/google.svg',
  GITHUB: '/icon/github.svg',
} as const

const SOCIAL_IN_DEVELOPMENT_MESSAGE = 'Chức năng đang trong quá trình phát triển'

export const AUTH_SOCIAL_COPY = {
  DIVIDER_TEXT: 'Hoặc',
  GOOGLE_LOGIN_BUTTON: 'Đăng nhập bằng Google',
  GOOGLE_REGISTER_BUTTON: 'Đăng ký bằng Google',
  GOOGLE_IN_DEVELOPMENT_MESSAGE: SOCIAL_IN_DEVELOPMENT_MESSAGE,
  GITHUB_LOGIN_BUTTON: 'Đăng nhập bằng GitHub',
  GITHUB_REGISTER_BUTTON: 'Đăng ký bằng GitHub',
  GITHUB_IN_DEVELOPMENT_MESSAGE: SOCIAL_IN_DEVELOPMENT_MESSAGE,
} as const

export type AuthRoutePath =
  | typeof ROUTES.LOGIN
  | typeof ROUTES.REGISTER
  | typeof ROUTES.FORGOT_PASSWORD

export interface AuthIllustrationConfig {
  src: string
  alt: string
}

export const AUTH_PAGE_ILLUSTRATIONS: Record<AuthRoutePath, AuthIllustrationConfig> = {
  [ROUTES.LOGIN]: {
    src: '/auth/login.svg',
    alt: 'Minh họa trang đăng nhập',
  },
  [ROUTES.REGISTER]: {
    src: '/auth/register.svg',
    alt: 'Minh họa trang đăng ký',
  },
  [ROUTES.FORGOT_PASSWORD]: {
    src: '/auth/forgot-password.svg',
    alt: 'Minh họa trang quên mật khẩu',
  },
}

export const AUTH_ILLUSTRATION_SOURCE_ACCENT = '#407bff'

export const AUTH_ILLUSTRATION_DARK_COLOR_MAP: Readonly<Record<string, string>> = {
  '#fafafa': '#243247',
  '#f5f5f5': '#162032',
  '#f0f0f0': '#26354a',
  '#ebebeb': '#314259',
  '#e6e6e6': '#2b3b52',
  '#e0e0e0': '#384a63',
}

export function getAuthPageIllustration(pathname: string): AuthIllustrationConfig | undefined {
  switch (pathname) {
    case ROUTES.LOGIN:
      return AUTH_PAGE_ILLUSTRATIONS[ROUTES.LOGIN]
    case ROUTES.REGISTER:
      return AUTH_PAGE_ILLUSTRATIONS[ROUTES.REGISTER]
    case ROUTES.FORGOT_PASSWORD:
      return AUTH_PAGE_ILLUSTRATIONS[ROUTES.FORGOT_PASSWORD]
    default:
      return undefined
  }
}
