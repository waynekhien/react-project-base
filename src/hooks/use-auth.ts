import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryObserverResult } from '@tanstack/react-query'
import { App } from 'antd'
import axios from 'axios'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { Control, Path } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { HTTP_STATUS } from '../constants/api.constant.ts'
import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import { AUTH_SESSION_COPY } from '../constants/auth.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import {
  SERVER_FORM_ERROR_TYPE,
  applyServerFormErrors,
} from '../lib/apply-server-form-errors.ts'
import type { ErrorCodeFieldTarget } from '../lib/apply-server-form-errors.ts'
import { resolvePostLoginRedirect } from '../lib/auth-redirect.ts'
import { getRefreshToken } from '../lib/auth-token.ts'
import { toNonEmptyText } from '../lib/string.ts'
import { loginSchema, registerSchema } from '../schemas/auth.schema.ts'
import type { LoginFormValues, RegisterFormValues } from '../schemas/auth.schema.ts'
import {
  clearAuthenticatedSession,
  useLoginMutation,
  useLogoutAllMutation,
  useLogoutMutation,
  useRegisterMutation,
} from '../services/auth/auth.mutations.ts'
import { authMeQueryOptions } from '../services/auth/auth.queries.ts'
import { useAppDispatch, useAppSelector } from '../store/hooks.ts'
import type { LoginPayload, RegisterPayload, UserProfile } from '../types/auth.type.ts'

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

function isUnauthorizedLogoutError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === HTTP_STATUS.UNAUTHORIZED
}

export interface UseAuthResult {
  user: UserProfile | undefined
  isAuthenticated: boolean
  isPending: boolean
  isFetching: boolean
  isError: boolean
  error: Error | null
  refetch: () => Promise<QueryObserverResult<UserProfile, Error>>
  hasRole: (roleCode: string) => boolean
  hasPermission: (permissionCode: string) => boolean
  logout: () => void
  logoutAll: () => Promise<void>
  isLoggingOut: boolean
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

// Hook dùng chung quản lý phiên hiện tại, thông tin tài khoản, phân quyền và đăng xuất
export function useAuth(): UseAuthResult {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const meQuery = useQuery(authMeQueryOptions(isAuthenticated))
  const { mutate: submitLogout, isPending: isLogoutPending } = useLogoutMutation({
    onSuccess: () => {
      message.success(AUTH_SESSION_COPY.LOGOUT_SUCCESS_MESSAGE)
    },
    onError: (error) => {
      if (isUnauthorizedLogoutError(error)) {
        message.success(AUTH_SESSION_COPY.LOGOUT_SUCCESS_MESSAGE)
        return
      }

      message.warning(AUTH_SESSION_COPY.LOGOUT_LOCAL_FALLBACK_MESSAGE)
    },
    onSettled: () => {
      void navigate(ROUTES.LOGIN, { replace: true, state: null })
    },
  })
  const { mutateAsync: submitLogoutAll, isPending: isLogoutAllPending } = useLogoutAllMutation()

  const user = meQuery.data
  const isLoggingOut = isLogoutPending || isLogoutAllPending

  const hasRole = useCallback(
    (roleCode: string): boolean => Boolean(user?.roles.includes(roleCode)),
    [user],
  )

  const hasPermission = useCallback(
    (permissionCode: string): boolean => Boolean(user?.permissions.includes(permissionCode)),
    [user],
  )

  const logout = useCallback((): void => {
    if (isLoggingOut) {
      return
    }

    const refreshToken = getRefreshToken()
    if (refreshToken === null) {
      clearAuthenticatedSession(queryClient, dispatch)
      message.success(AUTH_SESSION_COPY.LOGOUT_SUCCESS_MESSAGE)
      void navigate(ROUTES.LOGIN, { replace: true, state: null })
      return
    }

    submitLogout({ refreshToken })
  }, [dispatch, isLoggingOut, message, navigate, queryClient, submitLogout])

  const logoutAll = useCallback(async (): Promise<void> => {
    await submitLogoutAll()
  }, [submitLogoutAll])

  return {
    user,
    isAuthenticated,
    isPending: meQuery.isPending,
    isFetching: meQuery.isFetching,
    isError: meQuery.isError,
    error: meQuery.error,
    refetch: meQuery.refetch,
    hasRole,
    hasPermission,
    logout,
    logoutAll,
    isLoggingOut,
  }
}

// Hook quản lý form và xử lý submit đăng nhập
export function useLoginForm(): UseLoginFormResult {
  const { message } = App.useApp()
  const location = useLocation()
  const navigate = useNavigate()

  const { control, handleSubmit, formState, setError, clearErrors, getFieldState, subscribe } =
    useForm<LoginFormValues>({
      resolver: zodResolver(loginSchema),
      defaultValues: DEFAULT_LOGIN_VALUES,
    })

  const { mutate: submitLogin, isPending } = useLoginMutation({
    onSuccess: (response) => {
      const successMessage = toNonEmptyText(response.message)
      if (successMessage !== null) {
        message.success(successMessage)
      }
      void navigate(resolvePostLoginRedirect(location.state), { replace: true })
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
