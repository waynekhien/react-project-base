import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  DEFAULT_LOGIN_VALUES,
  LOGIN_ERROR_CODE_FIELD_MAP,
  LOGIN_FORM_FIELDS,
} from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import {
  SERVER_FORM_ERROR_TYPE,
  applyServerFormErrors,
} from '../../lib/apply-server-form-errors.ts'
import { toNonEmptyText } from '../../lib/string.ts'
import { createLoginSchema } from '../../schemas/auth.schema.ts'
import type { LoginFormValues } from '../../schemas/auth.schema.ts'
import { useLoginMutation } from '../../services/auth/auth.mutations.ts'
import type { LoginPayload } from '../../types/auth.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

const CHANGE_EVENT_TYPE = 'change'

function buildLoginPayload(values: LoginFormValues): LoginPayload {
  return {
    email: values.email,
    password: values.password,
  }
}

export interface UseLoginFormResult {
  control: Control<LoginFormValues>
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
}

// Hook quản lý form và xử lý submit đăng nhập
export function useLoginForm(): UseLoginFormResult {
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const loginSchema = useMemo(() => createLoginSchema(translateValidation), [translateValidation])

  const {
    control,
    handleSubmit,
    formState,
    setError,
    clearErrors,
    getFieldState,
    subscribe,
    trigger,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: DEFAULT_LOGIN_VALUES,
  })

  const { mutate: submitLogin, isPending } = useLoginMutation({
    onSuccess: (response) => {
      const successMessage = toNonEmptyText(response.message)
      if (successMessage !== null) {
        message.success(successMessage)
      }
      void navigate(ROUTES.HOME, { replace: true })
    },
    onError: (error) => {
      const errorMessage = applyServerFormErrors(error, setError, {
        validFields: LOGIN_FORM_FIELDS,
        errorCodeFieldMap: LOGIN_ERROR_CODE_FIELD_MAP,
      })

      if (errorMessage !== null) {
        message.error(errorMessage)
      }
    },
  })

  const { isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting = isFormSubmitting || isPending

  useRevalidateFormOnLocaleChange(errors, trigger, LOGIN_FORM_FIELDS)

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ name, type }) => {
          if (type !== CHANGE_EVENT_TYPE || (name !== 'email' && name !== 'password')) {
            return
          }

          const siblingField: Path<LoginFormValues> = name === 'email' ? 'password' : 'email'
          if (getFieldState(siblingField).error?.type === SERVER_FORM_ERROR_TYPE) {
            clearErrors(siblingField)
          }
        },
      }),
    [clearErrors, getFieldState, subscribe],
  )

  const submitHandler = useCallback(
    (values: LoginFormValues) => {
      submitLogin(buildLoginPayload(values))
    },
    [submitLogin],
  )

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isSubmitting,
    onSubmit,
  }
}
