import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  DEFAULT_SET_PASSWORD_VALUES,
  SET_PASSWORD_FORM_FIELDS,
} from '../../constants/account.constant.ts'
import { AUTH_ERROR_CODES } from '../../constants/auth-validation.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { parseApiError } from '../../lib/api-error.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import { createSetPasswordSchema } from '../../schemas/auth.schema.ts'
import type { SetPasswordFormValues } from '../../schemas/auth.schema.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'
import { useSetPasswordMutation } from '../../services/auth/auth.mutations.ts'
import type { SetPasswordPayload } from '../../types/auth.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

const SET_PASSWORD_CLIENT_FIELDS: readonly Path<SetPasswordFormValues>[] = [
  'newPassword',
  'confirmNewPassword',
]

function buildSetPasswordPayload(values: SetPasswordFormValues): SetPasswordPayload {
  return {
    newPassword: values.newPassword,
  }
}

export interface UseSetPasswordFormResult {
  control: Control<SetPasswordFormValues>
  isDirty: boolean
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
  onReset: () => void
}

// Hook quản lý form thiết lập mật khẩu lần đầu cho tài khoản tạo qua OAuth (hasPassword = false)
export function useSetPasswordForm(): UseSetPasswordFormResult {
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { t: translateAccount } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const setPasswordSchema = useMemo(
    () => createSetPasswordSchema(translateValidation),
    [translateValidation],
  )

  const { control, handleSubmit, reset, formState, setError, trigger } =
    useForm<SetPasswordFormValues>({
      resolver: zodResolver(setPasswordSchema),
      defaultValues: DEFAULT_SET_PASSWORD_VALUES,
    })

  const { mutate: submitSetPassword, isPending } = useSetPasswordMutation()

  const { isDirty, isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting = isFormSubmitting || isPending

  useRevalidateFormOnLocaleChange(errors, trigger, SET_PASSWORD_CLIENT_FIELDS)

  const submitHandler = useCallback(
    (values: SetPasswordFormValues) => {
      if (isPending) {
        return
      }

      submitSetPassword(buildSetPasswordPayload(values), {
        onSuccess: (response) => {
          reset(DEFAULT_SET_PASSWORD_VALUES)
          message.success(response.message || translateAccount('security.setPasswordSuccess'))
        },
        onError: (error) => {
          const apiError = parseApiError(error)
          if (apiError?.errorCode === AUTH_ERROR_CODES.PASSWORD_ALREADY_SET) {
            void queryClient.invalidateQueries({ queryKey: authKeys.me() })
          }

          const errorMessage = applyServerFormErrors(error, setError, {
            validFields: SET_PASSWORD_FORM_FIELDS,
          })

          if (errorMessage !== null) {
            message.error(errorMessage)
          }
        },
      })
    },
    [isPending, message, queryClient, reset, setError, submitSetPassword, translateAccount],
  )

  const onReset = useCallback((): void => {
    reset(DEFAULT_SET_PASSWORD_VALUES)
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
