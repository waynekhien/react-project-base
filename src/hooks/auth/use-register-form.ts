import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  DEFAULT_REGISTER_VALUES,
  REGISTER_ERROR_CODE_FIELD_MAP,
  REGISTER_FORM_FIELDS,
} from '../../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import { toNonEmptyText } from '../../lib/string.ts'
import { createRegisterSchema } from '../../schemas/auth.schema.ts'
import type { RegisterFormValues } from '../../schemas/auth.schema.ts'
import { useRegisterMutation } from '../../services/auth/auth.mutations.ts'
import type { RegisterPayload } from '../../types/auth.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

const REGISTER_CLIENT_FIELDS: readonly Path<RegisterFormValues>[] = [
  'name',
  'email',
  'password',
  'confirmPassword',
]

function buildRegisterPayload(values: RegisterFormValues): RegisterPayload {
  return {
    name: values.name,
    email: values.email,
    password: values.password,
  }
}

export interface UseRegisterFormResult {
  control: Control<RegisterFormValues>
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
}

// Hook quản lý form và xử lý submit đăng ký tài khoản
export function useRegisterForm(): UseRegisterFormResult {
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const { mutate: submitRegister, isPending } = useRegisterMutation()
  const registerSchema = useMemo(() => createRegisterSchema(translateValidation), [translateValidation])

  const { control, handleSubmit, formState, setError, trigger } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: DEFAULT_REGISTER_VALUES,
  })
  const { isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting = isFormSubmitting || isPending

  useRevalidateFormOnLocaleChange(errors, trigger, REGISTER_CLIENT_FIELDS)

  const submitHandler = useCallback(
    (values: RegisterFormValues) => {
      submitRegister(buildRegisterPayload(values), {
        onSuccess: (response) => {
          const successMessage = toNonEmptyText(response.message)
          if (successMessage !== null) {
            message.success(successMessage)
          }
          void navigate(ROUTES.LOGIN, { replace: true })
        },
        onError: (error) => {
          const errorMessage = applyServerFormErrors(error, setError, {
            validFields: REGISTER_FORM_FIELDS,
            errorCodeFieldMap: REGISTER_ERROR_CODE_FIELD_MAP,
          })

          if (errorMessage !== null) {
            message.error(errorMessage)
          }
        },
      })
    },
    [message, navigate, setError, submitRegister],
  )

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isSubmitting,
    onSubmit,
  }
}
