import { zodResolver } from '@hookform/resolvers/zod'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import {
  SERVER_FORM_ERROR_TYPE,
  applyServerFormErrors,
} from '../lib/apply-server-form-errors.ts'
import type { ErrorCodeFieldTarget } from '../lib/apply-server-form-errors.ts'
import { toNonEmptyText } from '../lib/string.ts'
import { loginSchema, registerSchema } from '../schemas/auth.schema.ts'
import type { LoginFormValues, RegisterFormValues } from '../schemas/auth.schema.ts'
import { useLoginMutation, useRegisterMutation } from '../services/auth/auth.mutations.ts'
import type { LoginPayload, RegisterPayload } from '../types/auth.type.ts'

const CHANGE_EVENT_TYPE = 'change'

const DEFAULT_LOGIN_VALUES: LoginFormValues = {
  email: '',
  password: '',
}

const LOGIN_FORM_FIELDS: readonly Path<LoginFormValues>[] = ['email', 'password']

const LOGIN_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<LoginFormValues>>
> = {
  [AUTH_ERROR_CODES.INVALID_CREDENTIALS]: ['email', 'password'],
}

const DEFAULT_REGISTER_VALUES: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

const REGISTER_FORM_FIELDS: readonly Path<RegisterFormValues>[] = ['name', 'email', 'password']

const REGISTER_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<RegisterFormValues>>
> = {
  [AUTH_ERROR_CODES.USER_ALREADY_EXISTS]: 'email',
}

function buildLoginPayload(values: LoginFormValues): LoginPayload {
  return {
    email: values.email,
    password: values.password,
  }
}

function buildRegisterPayload(values: RegisterFormValues): RegisterPayload {
  return {
    name: values.name,
    email: values.email,
    password: values.password,
  }
}

export interface UseLoginFormResult {
  control: Control<LoginFormValues>
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
}

export interface UseRegisterFormResult {
  control: Control<RegisterFormValues>
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
}

// Hook quản lý form và xử lý submit đăng nhập
export function useLoginForm(): UseLoginFormResult {
  const { message } = App.useApp()
  const { mutate: submitLogin, isPending } = useLoginMutation()

  const { control, handleSubmit, formState, setError, clearErrors, getFieldState, subscribe } =
    useForm<LoginFormValues>({
      resolver: zodResolver(loginSchema),
      defaultValues: DEFAULT_LOGIN_VALUES,
    })
  const { isSubmitting: isFormSubmitting } = formState
  const isSubmitting = isFormSubmitting || isPending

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
      submitLogin(buildLoginPayload(values), {
        onSuccess: (response) => {
          const successMessage = toNonEmptyText(response.message)
          if (successMessage !== null) {
            message.success(successMessage)
          }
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
    },
    [message, setError, submitLogin],
  )

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isSubmitting,
    onSubmit,
  }
}

// Hook quản lý form và xử lý submit đăng ký tài khoản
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
