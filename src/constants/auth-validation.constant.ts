import { UserGender } from '../types/auth.type.ts'

export const AUTH_FIELD_LIMITS = {
  EMAIL_MAX_LENGTH: 255,
  NAME_MAX_LENGTH: 100,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 72,
  PASSWORD_MAX_BYTES: 72,
  PHONE_MAX_LENGTH: 20,
  DESCRIPTION_MAX_LENGTH: 500,
  DATE_OF_BIRTH_MIN_YEAR: 1900,
} as const

export const AUTH_PATTERNS = {
  PASSWORD_STRENGTH: /^(?!\s)(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*(?<!\s)$/,
  PHONE: /^\+?[0-9](?:[\s-]?[0-9]){6,19}$/,
} as const

export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'invalid_credentials',
  INVALID_CURRENT_PASSWORD: 'invalid_current_password',
  PASSWORD_UNCHANGED: 'password_unchanged',
  PASSWORD_NOT_SET: 'password_not_set',
  PASSWORD_ALREADY_SET: 'password_already_set',
  INVALID_REFRESH_TOKEN: 'invalid_refresh_token',
  OAUTH_UNSUPPORTED_PROVIDER: 'oauth_unsupported_provider',
  OAUTH_ACCESS_DENIED: 'oauth_access_denied',
  OAUTH_INVALID_STATE: 'oauth_invalid_state',
  OAUTH_EMAIL_NOT_VERIFIED: 'oauth_email_not_verified',
  OAUTH_CANNOT_UNLINK_LAST_METHOD: 'oauth_cannot_unlink_last_method',
  INVALID_OAUTH_EXCHANGE_CODE: 'invalid_oauth_exchange_code',
  OAUTH_ACCOUNT_NOT_LINKED: 'oauth_account_not_linked',
  OAUTH_EMAIL_ALREADY_REGISTERED: 'oauth_email_already_registered',
  OAUTH_ACCOUNT_ALREADY_LINKED: 'oauth_account_already_linked',
  OAUTH_PROVIDER_ALREADY_LINKED: 'oauth_provider_already_linked',
  OAUTH_PROVIDER_ERROR: 'oauth_provider_error',
  OAUTH_PROVIDER_NOT_CONFIGURED: 'oauth_provider_not_configured',
  UNAUTHORIZED: 'unauthorized',
  USER_NOT_FOUND: 'user_not_found',
  USER_ALREADY_EXISTS: 'user_already_exists',
  USER_DEACTIVATED: 'user_deactivated',
  CSRF_VALIDATION_FAILED: 'csrf_validation_failed',
  REQUEST_PAYLOAD_VALIDATION_ERROR: 'request_payload_validation_error',
  TOO_MANY_REQUESTS: 'too_many_requests',
} as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]

export const UserGenderLabelKey = {
  MALE: 'gender.male',
  FEMALE: 'gender.female',
  OTHER: 'gender.other',
} as const

export type UserGenderLabelKey = (typeof UserGenderLabelKey)[keyof typeof UserGenderLabelKey]

export interface UserGenderOption {
  labelKey: UserGenderLabelKey
  value: UserGender
  iconSrc: string
}

export const USER_GENDER_ICONS: Readonly<Record<UserGender, string>> = {
  [UserGender.MALE]: '/icon/gender-male.svg',
  [UserGender.FEMALE]: '/icon/gender-female.svg',
  [UserGender.OTHER]: '/icon/gender-other.svg',
}

export const USER_GENDER_OPTIONS: readonly UserGenderOption[] = [
  {
    labelKey: UserGenderLabelKey.MALE,
    value: UserGender.MALE,
    iconSrc: USER_GENDER_ICONS[UserGender.MALE],
  },
  {
    labelKey: UserGenderLabelKey.FEMALE,
    value: UserGender.FEMALE,
    iconSrc: USER_GENDER_ICONS[UserGender.FEMALE],
  },
  {
    labelKey: UserGenderLabelKey.OTHER,
    value: UserGender.OTHER,
    iconSrc: USER_GENDER_ICONS[UserGender.OTHER],
  },
]
