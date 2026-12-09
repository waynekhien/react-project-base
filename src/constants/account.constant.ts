import type { Path } from 'react-hook-form'
import type { ErrorCodeFieldTarget } from '../lib/apply-server-form-errors.ts'
import type { ChangePasswordFormValues, UpdateProfileFormValues } from '../schemas/auth.schema.ts'
import { AUTH_ERROR_CODES } from './auth-validation.constant.ts'
import { AUTH_SOCIAL_ICONS } from './auth.constant.ts'

export const AccountTabKey = {
  ACCOUNT: 'account',
  SECURITY: 'security',
} as const

export type AccountTabKey = (typeof AccountTabKey)[keyof typeof AccountTabKey]

export const ACCOUNT_FORM_IDS = {
  PROFILE: 'account-profile-form',
  CHANGE_PASSWORD: 'account-change-password-form',
} as const

export const ACCOUNT_PAGE_COPY = {
  TAB_ACCOUNT: 'Tài khoản',
  TAB_SECURITY: 'Bảo mật',
  CANCEL_BUTTON: 'Hủy',
  SAVE_BUTTON: 'Lưu thay đổi',
  IN_DEVELOPMENT_MESSAGE: 'Chức năng đang trong quá trình phát triển',
} as const

export const ACCOUNT_PROFILE_PHOTO_COPY = {
  TITLE: 'Ảnh đại diện',
  SUBTITLE: 'JPG, PNG hoặc GIF, tối đa 2 MB.',
  UPLOAD_BUTTON: 'Tải lên',
  REMOVE_BUTTON: 'Xóa',
} as const

export const ConnectedAccountProvider = {
  GOOGLE: 'google',
  GITHUB: 'github',
} as const

export type ConnectedAccountProvider =
  (typeof ConnectedAccountProvider)[keyof typeof ConnectedAccountProvider]

export interface ConnectedAccountItem {
  id: ConnectedAccountProvider
  name: string
  statusText: string
  iconSrc: string
  isMonochromeIcon?: boolean
}

export const ACCOUNT_CONNECTED_COPY = {
  TITLE: 'Tài khoản liên kết',
  SUBTITLE: 'Kết nối tài khoản bên thứ ba để đăng nhập nhanh hơn.',
  STATUS_NOT_CONNECTED: 'Chưa liên kết',
  CONNECT_BUTTON: 'Liên kết',
} as const

export const CONNECTED_ACCOUNT_ITEMS: readonly ConnectedAccountItem[] = [
  {
    id: ConnectedAccountProvider.GOOGLE,
    name: 'Google',
    statusText: ACCOUNT_CONNECTED_COPY.STATUS_NOT_CONNECTED,
    iconSrc: AUTH_SOCIAL_ICONS.GOOGLE,
  },
  {
    id: ConnectedAccountProvider.GITHUB,
    name: 'GitHub',
    statusText: ACCOUNT_CONNECTED_COPY.STATUS_NOT_CONNECTED,
    iconSrc: AUTH_SOCIAL_ICONS.GITHUB,
    isMonochromeIcon: true,
  },
]

export const ACCOUNT_PERSONAL_INFO_COPY = {
  TITLE: 'Thông tin cá nhân',
  SUBTITLE: 'Thông tin hiển thị trên toàn hệ thống và hồ sơ của bạn.',
  NAME_LABEL: 'Họ và tên',
  NAME_PLACEHOLDER: 'Nguyễn Văn A',
  EMAIL_LABEL: 'Địa chỉ email',
  PHONE_LABEL: 'Số điện thoại',
  PHONE_PLACEHOLDER: '0912 345 678',
  GENDER_LABEL: 'Giới tính',
  GENDER_PLACEHOLDER: 'Chọn giới tính',
  DESCRIPTION_LABEL: 'Giới thiệu',
  DESCRIPTION_PLACEHOLDER: 'Viết vài dòng giới thiệu ngắn về bản thân...',
} as const

export const ACCOUNT_PROFILE_FIELD_IDS = {
  NAME: 'account-profile-name',
  EMAIL: 'account-profile-email',
  PHONE: 'account-profile-phone',
  GENDER: 'account-profile-gender',
  DESCRIPTION: 'account-profile-description',
} as const

export const DEFAULT_UPDATE_PROFILE_VALUES: UpdateProfileFormValues = {
  name: '',
  gender: null,
  phone: '',
  description: '',
}

export const UPDATE_PROFILE_FORM_FIELDS: readonly Path<UpdateProfileFormValues>[] = [
  'name',
  'gender',
  'phone',
  'description',
]

export const ACCOUNT_SECURITY_COPY = {
  CHANGE_PASSWORD_TITLE: 'Đổi mật khẩu',
  CHANGE_PASSWORD_SUBTITLE: 'Sử dụng mật khẩu mạnh để bảo vệ tài khoản của bạn.',
  CURRENT_PASSWORD_LABEL: 'Mật khẩu hiện tại',
  CURRENT_PASSWORD_PLACEHOLDER: 'Nhập mật khẩu hiện tại',
  NEW_PASSWORD_LABEL: 'Mật khẩu mới',
  NEW_PASSWORD_PLACEHOLDER: 'Nhập mật khẩu mới',
  CONFIRM_PASSWORD_LABEL: 'Xác nhận mật khẩu mới',
  CONFIRM_PASSWORD_PLACEHOLDER: 'Nhập lại mật khẩu mới',
  PASSWORD_NOTICE:
    'Sau khi đổi mật khẩu, toàn bộ các thiết bị đang đăng nhập sẽ được đăng xuất để đảm bảo an toàn.',
  CHANGE_PASSWORD_BUTTON: 'Cập nhật mật khẩu',
  CHANGE_PASSWORD_SUCCESS_MESSAGE: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
  SESSIONS_TITLE: 'Quản lý phiên đăng nhập',
  SESSIONS_SUBTITLE: 'Kiểm soát và thu hồi quyền truy cập trên các thiết bị khác.',
  CURRENT_SESSION_TITLE: 'Phiên đăng nhập hiện tại',
  CURRENT_SESSION_STATUS: 'Đang hoạt động',
  CURRENT_SESSION_DESCRIPTION: 'Trình duyệt hiện tại đang sử dụng phiên làm việc này.',
  LOGOUT_ALL_TITLE: 'Đăng xuất khỏi mọi thiết bị',
  LOGOUT_ALL_DESCRIPTION:
    'Thu hồi toàn bộ refresh token đang hoạt động trên mọi trình duyệt và thiết bị khác.',
  LOGOUT_ALL_BUTTON: 'Đăng xuất mọi thiết bị',
} as const

export const ACCOUNT_CHANGE_PASSWORD_FIELD_IDS = {
  CURRENT_PASSWORD: 'account-current-password',
  NEW_PASSWORD: 'account-new-password',
  CONFIRM_NEW_PASSWORD: 'account-confirm-new-password',
} as const

export const DEFAULT_CHANGE_PASSWORD_VALUES: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
}

export const CHANGE_PASSWORD_FORM_FIELDS: readonly Path<ChangePasswordFormValues>[] = [
  'currentPassword',
  'newPassword',
]

export const CHANGE_PASSWORD_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<ChangePasswordFormValues>>
> = {
  [AUTH_ERROR_CODES.INVALID_CURRENT_PASSWORD]: 'currentPassword',
  [AUTH_ERROR_CODES.PASSWORD_UNCHANGED]: 'newPassword',
}
