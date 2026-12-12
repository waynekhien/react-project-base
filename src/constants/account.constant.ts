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

export const ConnectedAccountProvider = {
  GOOGLE: 'google',
  GITHUB: 'github',
} as const

export type ConnectedAccountProvider =
  (typeof ConnectedAccountProvider)[keyof typeof ConnectedAccountProvider]

export interface ConnectedAccountItem {
  id: ConnectedAccountProvider
  name: string
  iconSrc: string
  isMonochromeIcon?: boolean
}

export const CONNECTED_ACCOUNT_ITEMS: readonly ConnectedAccountItem[] = [
  {
    id: ConnectedAccountProvider.GOOGLE,
    name: 'Google',
    iconSrc: AUTH_SOCIAL_ICONS.GOOGLE,
  },
  {
    id: ConnectedAccountProvider.GITHUB,
    name: 'GitHub',
    iconSrc: AUTH_SOCIAL_ICONS.GITHUB,
    isMonochromeIcon: true,
  },
]

export const ACCOUNT_PROFILE_FIELD_IDS = {
  NAME: 'account-profile-name',
  EMAIL: 'account-profile-email',
  PHONE: 'account-profile-phone',
  GENDER: 'account-profile-gender',
  DATE_OF_BIRTH: 'account-profile-date-of-birth',
  DESCRIPTION: 'account-profile-description',
} as const

export const DEFAULT_UPDATE_PROFILE_VALUES: UpdateProfileFormValues = {
  name: '',
  gender: null,
  phone: '',
  dateOfBirth: null,
  description: '',
}

export const UPDATE_PROFILE_FORM_FIELDS: readonly Path<UpdateProfileFormValues>[] = [
  'name',
  'gender',
  'phone',
  'dateOfBirth',
  'description',
]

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
