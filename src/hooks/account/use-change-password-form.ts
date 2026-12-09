import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import {
  ACCOUNT_SECURITY_COPY,
  CHANGE_PASSWORD_ERROR_CODE_FIELD_MAP,
  CHANGE_PASSWORD_FORM_FIELDS,
  DEFAULT_CHANGE_PASSWORD_VALUES,
} from '../../constants/account.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import { changePasswordSchema } from '../../schemas/auth.schema.ts'
import type { ChangePasswordFormValues } from '../../schemas/auth.schema.ts'
import { useChangePasswordMutation } from '../../services/auth/auth.mutations.ts'
import type { ChangePasswordPayload } from '../../types/auth.type.ts'

function buildChangePasswordPayload(values: ChangePasswordFormValues): ChangePasswordPayload {
  return {
    currentPassword: values.currentPassword,
    newPassword: values.newPassword,
  }
}

export interface UseChangePasswordFormResult {
  control: Control<ChangePasswordFormValues>
  isDirty: boolean
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
  onReset: () => void
}

// Hook quản lý form và xử lý submit đổi mật khẩu tài khoản hiện tại
export function useChangePasswordForm(): UseChangePasswordFormResult {
  const { message } = App.useApp()
  const navigate = useNavigate()

  const { control, handleSubmit, reset, formState, setError } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: DEFAULT_CHANGE_PASSWORD_VALUES,
  })

  const { mutate: submitChangePassword, isPending } = useChangePasswordMutation({
    onSuccess: () => {
      message.success(ACCOUNT_SECURITY_COPY.CHANGE_PASSWORD_SUCCESS_MESSAGE)
      void navigate(ROUTES.LOGIN, { replace: true, state: null })
    },
    onError: (error) => {
      const errorMessage = applyServerFormErrors(error, setError, {
        validFields: CHANGE_PASSWORD_FORM_FIELDS,
        errorCodeFieldMap: CHANGE_PASSWORD_ERROR_CODE_FIELD_MAP,
      })

      if (errorMessage !== null) {
        message.error(errorMessage)
      }
    },
  })

  const { isDirty, isSubmitting: isFormSubmitting } = formState
  const isSubmitting = isFormSubmitting || isPending

  const submitHandler = useCallback(
    (values: ChangePasswordFormValues) => {
      if (isPending) {
        return
      }

      submitChangePassword(buildChangePasswordPayload(values))
    },
    [isPending, submitChangePassword],
  )

  const onReset = useCallback((): void => {
    reset(DEFAULT_CHANGE_PASSWORD_VALUES)
  }, [reset])

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isDirty,
    isSubmitting,
    onSubmit,
    onReset,
  }
}
