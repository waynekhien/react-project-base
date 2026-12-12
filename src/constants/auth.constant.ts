import type { Path } from 'react-hook-form'
import type { ErrorCodeFieldTarget } from '../lib/apply-server-form-errors.ts'
import type { LoginFormValues, RegisterFormValues } from '../schemas/auth.schema.ts'
import { AUTH_ERROR_CODES } from './auth-validation.constant.ts'
import { ROUTES } from './routes.constant.ts'

export const AUTH_SYNC_CHANNEL_NAME = 'react-project-base:auth-session'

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

export const AUTH_FORGOT_PASSWORD_FIELD_IDS = {
  EMAIL: 'forgot-password-email',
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

export type AuthRoutePath =
  | typeof ROUTES.LOGIN
  | typeof ROUTES.REGISTER
  | typeof ROUTES.FORGOT_PASSWORD

export const AuthIllustrationAltKey = {
  LOGIN: 'illustrations.login',
  REGISTER: 'illustrations.register',
  FORGOT_PASSWORD: 'illustrations.forgotPassword',
} as const

export type AuthIllustrationAltKey =
  (typeof AuthIllustrationAltKey)[keyof typeof AuthIllustrationAltKey]

export interface AuthIllustrationConfig {
  src: string
  altKey: AuthIllustrationAltKey
}

export const AUTH_PAGE_ILLUSTRATIONS: Record<AuthRoutePath, AuthIllustrationConfig> = {
  [ROUTES.LOGIN]: {
    src: '/auth/login.svg',
    altKey: AuthIllustrationAltKey.LOGIN,
  },
  [ROUTES.REGISTER]: {
    src: '/auth/register.svg',
    altKey: AuthIllustrationAltKey.REGISTER,
  },
  [ROUTES.FORGOT_PASSWORD]: {
    src: '/auth/forgot-password.svg',
    altKey: AuthIllustrationAltKey.FORGOT_PASSWORD,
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
