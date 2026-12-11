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
  INVALID_REFRESH_TOKEN: 'invalid_refresh_token',
  UNAUTHORIZED: 'unauthorized',
  USER_NOT_FOUND: 'user_not_found',
  USER_ALREADY_EXISTS: 'user_already_exists',
  USER_DEACTIVATED: 'user_deactivated',
  CSRF_VALIDATION_FAILED: 'csrf_validation_failed',
  REQUEST_PAYLOAD_VALIDATION_ERROR: 'request_payload_validation_error',
  TOO_MANY_REQUESTS: 'too_many_requests',
} as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]

export interface UserGenderOption {
  label: string
  value: UserGender
  iconSrc: string
}

export const USER_GENDER_ICONS: Readonly<Record<UserGender, string>> = {
  [UserGender.MALE]: '/icon/gender-male.svg',
  [UserGender.FEMALE]: '/icon/gender-female.svg',
  [UserGender.OTHER]: '/icon/gender-other.svg',
}

export const USER_GENDER_OPTIONS: readonly UserGenderOption[] = [
  { label: 'Nam', value: UserGender.MALE, iconSrc: USER_GENDER_ICONS[UserGender.MALE] },
  { label: 'Nữ', value: UserGender.FEMALE, iconSrc: USER_GENDER_ICONS[UserGender.FEMALE] },
  { label: 'Khác', value: UserGender.OTHER, iconSrc: USER_GENDER_ICONS[UserGender.OTHER] },
]

export const AUTH_VALIDATION_MESSAGES = {
  EMAIL_REQUIRED: 'Vui lòng nhập email',
  EMAIL_INVALID: 'Email không đúng định dạng',
  EMAIL_MAX_LENGTH: `Email tối đa ${AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH} ký tự`,
  NAME_REQUIRED: 'Vui lòng nhập họ và tên',
  NAME_MAX_LENGTH: `Họ và tên tối đa ${AUTH_FIELD_LIMITS.NAME_MAX_LENGTH} ký tự`,
  PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu',
  PASSWORD_MIN_LENGTH: `Mật khẩu tối thiểu ${AUTH_FIELD_LIMITS.PASSWORD_MIN_LENGTH} ký tự`,
  PASSWORD_MAX_LENGTH: `Mật khẩu tối đa ${AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH} ký tự`,
  PASSWORD_MAX_BYTES: `Mật khẩu tối đa ${AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES} bytes UTF-8`,
  PASSWORD_STRENGTH:
    'Mật khẩu phải gồm chữ hoa, chữ thường, chữ số và không có khoảng trắng đầu/cuối',
  CURRENT_PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu hiện tại',
  NEW_PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu mới',
  NEW_PASSWORD_MUST_DIFFER: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  CONFIRM_PASSWORD_REQUIRED: 'Vui lòng xác nhận mật khẩu',
  CONFIRM_PASSWORD_MISMATCH: 'Mật khẩu xác nhận không khớp',
  PHONE_MAX_LENGTH: `Số điện thoại tối đa ${AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH} ký tự`,
  PHONE_INVALID: 'Số điện thoại không hợp lệ (7–20 chữ số, có thể bắt đầu bằng +)',
  DESCRIPTION_MAX_LENGTH: `Giới thiệu tối đa ${AUTH_FIELD_LIMITS.DESCRIPTION_MAX_LENGTH} ký tự`,
  DATE_OF_BIRTH_INVALID: 'Ngày sinh không hợp lệ',
  DATE_OF_BIRTH_MIN: `Ngày sinh phải từ năm ${AUTH_FIELD_LIMITS.DATE_OF_BIRTH_MIN_YEAR} trở đi`,
  DATE_OF_BIRTH_FUTURE: 'Ngày sinh không được lớn hơn ngày hiện tại',
} as const
