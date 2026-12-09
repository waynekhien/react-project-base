import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryObserverResult } from '@tanstack/react-query'
import { App } from 'antd'
import axios from 'axios'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { HTTP_STATUS } from '../../constants/api.constant.ts'
import { AUTH_SESSION_COPY } from '../../constants/auth.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { getApiErrorMessage } from '../../lib/api-error.ts'
import { getRefreshToken, hasStoredTokens } from '../../lib/auth-token.ts'
import {
  clearAuthenticatedSession,
  useLogoutAllMutation,
  useLogoutMutation,
} from '../../services/auth/auth.mutations.ts'
import { authMeQueryOptions } from '../../services/auth/auth.queries.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import type { UserProfile } from '../../types/auth.type.ts'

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
  logoutAll: () => void
  isLoggingOut: boolean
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
      void navigate(ROUTES.LOGIN, { replace: true })
    },
  })
  const { mutate: submitLogoutAll, isPending: isLogoutAllPending } = useLogoutAllMutation({
    onSuccess: () => {
      message.success(AUTH_SESSION_COPY.LOGOUT_ALL_SUCCESS_MESSAGE)
      void navigate(ROUTES.LOGIN, { replace: true })
    },
    onError: (error) => {
      if (!hasStoredTokens()) {
        return
      }

      const errorMessage = getApiErrorMessage(error)
      if (errorMessage !== null) {
        message.error(errorMessage)
      }
    },
  })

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
      void navigate(ROUTES.LOGIN, { replace: true })
      return
    }

    submitLogout({ refreshToken })
  }, [dispatch, isLoggingOut, message, navigate, queryClient, submitLogout])

  const logoutAll = useCallback((): void => {
    if (isLoggingOut) {
      return
    }

    submitLogoutAll()
  }, [isLoggingOut, submitLogoutAll])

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
