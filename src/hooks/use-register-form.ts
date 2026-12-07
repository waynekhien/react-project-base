import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import { applyServerFormErrors } from '../lib/apply-server-form-errors.ts'
import { registerSchema } from '../schemas/auth.schema.ts'
import type { RegisterFormValues } from '../schemas/auth.schema.ts'
import { useRegisterMutation } from '../services/auth/auth.mutations.ts'
import type { RegisterPayload } from '../types/auth.type.ts'

const DEFAULT_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

const REGISTER_FORM_FIELDS: readonly Path<RegisterFormValues>[] = ['name', 'email', 'password']

const REGISTER_ERROR_CODE_FIELD_MAP: Partial<Record<string, Path<RegisterFormValues>>> = {
  [AUTH_ERROR_CODES.USER_ALREADY_EXISTS]: 'email',
}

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

export function useRegisterForm(): UseRegisterFormResult {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const { mutate: submitRegister, isPending } = useRegisterMutation()

  const { control, handleSubmit, formState, setError } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: DEFAULT_REGISTER_VALUES,
  })
  const { isSubmitting: isFormSubmitting } = formState
  const isSubmitting = isFormSubmitting || isPending

  const submitHandler = useCallback(
    (values: RegisterFormValues) => {
      submitRegister(buildRegisterPayload(values), {
        onSuccess: (response) => {
          const successMessage = response.message.trim()
          if (successMessage.length > 0) {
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
