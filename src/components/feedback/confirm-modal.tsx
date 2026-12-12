import { ExclamationCircleFilled, InfoCircleFilled } from '@ant-design/icons'
import { Modal, theme } from 'antd'
import type { GlobalToken } from 'antd'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CONFIRM_MODAL_DEFAULTS,
  ConfirmModalVariant,
} from '../../constants/confirm-modal.constant.ts'

interface VariantIconStyle {
  backgroundColor: string
  color: string
}

function getVariantIconStyle(
  variant: ConfirmModalVariant,
  token: GlobalToken,
): VariantIconStyle {
  switch (variant) {
    case ConfirmModalVariant.DANGER:
      return {
        backgroundColor: token.colorErrorBg,
        color: token.colorError,
      }
    case ConfirmModalVariant.WARNING:
      return {
        backgroundColor: token.colorWarningBg,
        color: token.colorWarning,
      }
    case ConfirmModalVariant.INFO:
      return {
        backgroundColor: token.colorPrimaryBg,
        color: token.colorPrimary,
      }
  }
}

export interface ConfirmModalProps {
  open: boolean
  title: ReactNode
  subtitle?: ReactNode
  variant?: ConfirmModalVariant
  icon?: ReactNode
  confirmText?: string
  cancelText?: string
  confirmIcon?: ReactNode
  confirmLoading?: boolean
  width?: number
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmModal({
  open,
  title,
  subtitle,
  variant = ConfirmModalVariant.WARNING,
  icon,
  confirmText,
  cancelText,
  confirmIcon,
  confirmLoading = false,
  width = CONFIRM_MODAL_DEFAULTS.WIDTH_PX,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { t: translate } = useTranslation()
  const { token } = theme.useToken()
  const iconStyle = getVariantIconStyle(variant, token)
  const isDanger = variant === ConfirmModalVariant.DANGER
  const resolvedConfirmText = confirmText ?? translate('confirmModal.defaultConfirm')
  const resolvedCancelText = cancelText ?? translate('confirmModal.defaultCancel')
  const resolvedIcon =
    icon ??
    (variant === ConfirmModalVariant.INFO ? <InfoCircleFilled /> : <ExclamationCircleFilled />)

  function handleCancel(): void {
    if (confirmLoading) {
      return
    }

    onCancel()
  }

  return (
    <Modal
      open={open}
      centered
      width={width}
      title={
        <div className="flex items-center gap-2.5 pr-6">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-base"
            style={iconStyle}
          >
            {resolvedIcon}
          </span>
          <span className="text-base font-semibold leading-6 text-heading">{title}</span>
        </div>
      }
      okText={resolvedConfirmText}
      cancelText={resolvedCancelText}
      okButtonProps={{
        danger: isDanger,
        icon: confirmIcon,
      }}
      cancelButtonProps={{
        disabled: confirmLoading,
      }}
      confirmLoading={confirmLoading}
      closable={!confirmLoading}
      maskClosable={!confirmLoading}
      keyboard={!confirmLoading}
      onOk={onConfirm}
      onCancel={handleCancel}
    >
      {subtitle ? (
        <p className="mt-2 mb-0 text-sm leading-5 text-foreground-muted">{subtitle}</p>
      ) : null}
    </Modal>
  )
}

export default ConfirmModal
