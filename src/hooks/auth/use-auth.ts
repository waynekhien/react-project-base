import { useQuery } from '@tanstack/react-query'
import type { QueryObserverResult } from '@tanstack/react-query'
import { App } from 'antd'
import axios from 'axios'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { HTTP_STATUS } from '../../constants/api.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { getApiErrorMessage } from '../../lib/api-error.ts'
import { handleBootstrapRefreshError } from '../../lib/auth-bootstrap.ts'
import { hasAccessToken } from '../../lib/auth-token.ts'
import { refreshAccessTokenForBootstrap } from '../../lib/http-client.ts'
import {
  hasAllPermissions as checkAllPermissions,
  hasAnyPermission as checkAnyPermission,
  hasAnyRole as checkAnyRole,
  hasPermission as checkPermission,
  hasRole as checkRole,
} from '../../lib/rbac.ts'
import { useLogoutAllMutation, useLogoutMutation } from '../../services/auth/auth.mutations.ts'
import { authMeQueryOptions } from '../../services/auth/auth.queries.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import {
  AuthSessionStatus,
  sessionCheckStarted,
  sessionEstablished,
} from '../../store/slices/auth.slice.ts'
import type { UserProfile } from '../../types/auth.type.ts'

function isUnauthorizedLogoutError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === HTTP_STATUS.UNAUTHORIZED
}

export interface UseAuthResult {
  user: UserProfile | undefined
  isAuthenticated: boolean
  isCheckingSession: boolean
  isBootstrapError: boolean
  bootstrapErrorMessage: string | null
  bootstrapErrorStatusCode: number | null
  isPending: boolean
  isFetching: boolean
  isError: boolean
  error: Error | null
  refetch: () => Promise<QueryObserverResult<UserProfile, Error>>
  retrySessionBootstrap: () => void
  hasRole: (roleCode: string) => boolean
  hasAnyRole: (roleCodes: readonly string[]) => boolean
  hasPermission: (permissionCode: string) => boolean
  hasAllPermissions: (permissionCodes: readonly string[]) => boolean
  hasAnyPermission: (permissionCodes: readonly string[]) => boolean
  logout: () => void
  logoutAll: () => void
  isLoggingOut: boolean
}

// Hook dùng chung quản lý phiên hiện tại, thông tin tài khoản, phân quyền và đăng xuất
export function useAuth(): UseAuthResult {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const sessionStatus = useAppSelector((state) => state.auth.status)
  const bootstrapErrorMessage = useAppSelector((state) => state.auth.bootstrapErrorMessage)
  const bootstrapErrorStatusCode = useAppSelector((state) => state.auth.bootstrapErrorStatusCode)
  const isAuthenticated = sessionStatus === AuthSessionStatus.AUTHENTICATED
  const isCheckingSession = sessionStatus === AuthSessionStatus.CHECKING
  const isBootstrapError = sessionStatus === AuthSessionStatus.ERROR

  const meQuery = useQuery(authMeQueryOptions(isAuthenticated))
  const { mutate: submitLogout, isPending: isLogoutPending } = useLogoutMutation({
    onSuccess: () => {
      message.success(translate('session.logoutSuccess'))
    },
    onError: (error) => {
      if (isUnauthorizedLogoutError(error)) {
        message.success(translate('session.logoutSuccess'))
        return
      }

      message.warning(translate('session.logoutLocalFallback'))
    },
    onSettled: () => {
      void navigate(ROUTES.LOGIN, { replace: true })
    },
  })
  const { mutate: submitLogoutAll, isPending: isLogoutAllPending } = useLogoutAllMutation({
    onSuccess: () => {
      message.success(translate('session.logoutAllSuccess'))
      void navigate(ROUTES.LOGIN, { replace: true })
    },
    onError: (error) => {
      if (!hasAccessToken()) {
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
    (roleCode: string): boolean => checkRole(user?.roles, roleCode),
    [user],
  )

  const hasAnyRole = useCallback(
    (roleCodes: readonly string[]): boolean => checkAnyRole(user?.roles, roleCodes),
    [user],
  )

  const hasPermission = useCallback(
    (permissionCode: string): boolean => checkPermission(user?.permissions, permissionCode),
    [user],
  )

  const hasAllPermissions = useCallback(
    (permissionCodes: readonly string[]): boolean =>
      checkAllPermissions(user?.permissions, permissionCodes),
    [user],
  )

  const hasAnyPermission = useCallback(
    (permissionCodes: readonly string[]): boolean =>
      checkAnyPermission(user?.permissions, permissionCodes),
    [user],
  )

  const retrySessionBootstrap = useCallback((): void => {
    if (isCheckingSession) {
      return
    }

    dispatch(sessionCheckStarted())
    void refreshAccessTokenForBootstrap().then(
      () => {
        dispatch(sessionEstablished())
      },
      (error: unknown) => {
        handleBootstrapRefreshError(error, dispatch, (warningMessage) => {
          message.warning(warningMessage)
        })
      },
    )
  }, [dispatch, isCheckingSession, message])

  const logout = useCallback((): void => {
    if (isLoggingOut) {
      return
    }

    submitLogout()
  }, [isLoggingOut, submitLogout])

  const logoutAll = useCallback((): void => {
    if (isLoggingOut) {
      return
    }

    submitLogoutAll()
  }, [isLoggingOut, submitLogoutAll])

  return {
    user,
    isAuthenticated,
    isCheckingSession,
    isBootstrapError,
    bootstrapErrorMessage,
    bootstrapErrorStatusCode,
    isPending: meQuery.isPending,
    isFetching: meQuery.isFetching,
    isError: meQuery.isError,
    error: meQuery.error,
    refetch: meQuery.refetch,
    retrySessionBootstrap,
    hasRole,
    hasAnyRole,
    hasPermission,
    hasAllPermissions,
    hasAnyPermission,
    logout,
    logoutAll,
    isLoggingOut,
  }
}
