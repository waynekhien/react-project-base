import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  CHANGE_PASSWORD_ERROR_CODE_FIELD_MAP,
  CHANGE_PASSWORD_FORM_FIELDS,
  DEFAULT_CHANGE_PASSWORD_VALUES,
} from '../../constants/account.constant.ts'
import { AUTH_ERROR_CODES } from '../../constants/auth-validation.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { parseApiError } from '../../lib/api-error.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import { createChangePasswordSchema } from '../../schemas/auth.schema.ts'
import type { ChangePasswordFormValues } from '../../schemas/auth.schema.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'
import { useChangePasswordMutation } from '../../services/auth/auth.mutations.ts'
import type { ChangePasswordPayload } from '../../types/auth.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

const CHANGE_PASSWORD_CLIENT_FIELDS: readonly Path<ChangePasswordFormValues>[] = [
  'currentPassword',
  'newPassword',
  'confirmNewPassword',
]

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
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { t: translateAccount } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const changePasswordSchema = useMemo(
    () => createChangePasswordSchema(translateValidation),
    [translateValidation],
  )

  const { control, handleSubmit, reset, formState, setError, trigger } =
    useForm<ChangePasswordFormValues>({
      resolver: zodResolver(changePasswordSchema),
      defaultValues: DEFAULT_CHANGE_PASSWORD_VALUES,
    })

  const { mutate: submitChangePassword, isPending } = useChangePasswordMutation({
    onSuccess: () => {
      message.success(translateAccount('security.changePasswordSuccess'))
      void navigate(ROUTES.LOGIN, { replace: true })
    },
    onError: (error) => {
      const apiError = parseApiError(error)
      if (apiError?.errorCode === AUTH_ERROR_CODES.PASSWORD_NOT_SET) {
        void queryClient.invalidateQueries({ queryKey: authKeys.me() })
      }

      const errorMessage = applyServerFormErrors(error, setError, {
        validFields: CHANGE_PASSWORD_FORM_FIELDS,
        errorCodeFieldMap: CHANGE_PASSWORD_ERROR_CODE_FIELD_MAP,
      })

      if (errorMessage !== null) {
        message.error(errorMessage)
      }
    },
  })

  const { isDirty, isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting = isFormSubmitting || isPending

  useRevalidateFormOnLocaleChange(errors, trigger, CHANGE_PASSWORD_CLIENT_FIELDS)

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
