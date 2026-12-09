export const ConfirmModalVariant = {
  DANGER: 'danger',
  WARNING: 'warning',
  INFO: 'info',
} as const

export type ConfirmModalVariant =
  (typeof ConfirmModalVariant)[keyof typeof ConfirmModalVariant]

export const CONFIRM_MODAL_DEFAULTS = {
  WIDTH_PX: 440,
  CONFIRM_TEXT: 'Xác nhận',
  CANCEL_TEXT: 'Hủy',
} as const
