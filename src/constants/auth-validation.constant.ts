import { UserGender } from '../types/auth.type.ts'

export const AUTH_FIELD_LIMITS = {
  EMAIL_MAX_LENGTH: 255,
  NAME_MAX_LENGTH: 100,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 72,
  PASSWORD_MAX_BYTES: 72,
  PHONE_MAX_LENGTH: 20,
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
  REQUEST_PAYLOAD_VALIDATION_ERROR: 'request_payload_validation_error',
  TOO_MANY_REQUESTS: 'too_many_requests',
} as const

export type AuthErrorCode = (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES]

export interface UserGenderOption {
  label: string
  value: UserGender
}

export const USER_GENDER_OPTIONS: readonly UserGenderOption[] = [
  { label: 'Nam', value: UserGender.MALE },
  { label: 'Nữ', value: UserGender.FEMALE },
  { label: 'Khác', value: UserGender.OTHER },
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
} as const

export const AUTH_SERVER_ERROR_MESSAGES: Readonly<Record<AuthErrorCode, string>> = {
  [AUTH_ERROR_CODES.INVALID_CREDENTIALS]: 'Email hoặc mật khẩu không chính xác',
  [AUTH_ERROR_CODES.INVALID_CURRENT_PASSWORD]: 'Mật khẩu hiện tại không chính xác',
  [AUTH_ERROR_CODES.PASSWORD_UNCHANGED]: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  [AUTH_ERROR_CODES.INVALID_REFRESH_TOKEN]: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại',
  [AUTH_ERROR_CODES.UNAUTHORIZED]: 'Bạn cần đăng nhập để thực hiện thao tác này',
  [AUTH_ERROR_CODES.USER_NOT_FOUND]: 'Không tìm thấy thông tin tài khoản',
  [AUTH_ERROR_CODES.USER_ALREADY_EXISTS]: 'Email này đã được sử dụng',
  [AUTH_ERROR_CODES.USER_DEACTIVATED]: 'Tài khoản của bạn đã bị vô hiệu hóa',
  [AUTH_ERROR_CODES.REQUEST_PAYLOAD_VALIDATION_ERROR]:
    'Dữ liệu gửi lên chưa hợp lệ, vui lòng kiểm tra lại',
  [AUTH_ERROR_CODES.TOO_MANY_REQUESTS]:
    'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút',
}
