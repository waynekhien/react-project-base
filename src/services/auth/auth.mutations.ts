import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { clearAuthTokens, setAuthTokens } from '../../lib/auth-token.ts'
import { bumpAuthSessionEpoch } from '../../lib/http-client.ts'
import { useAppDispatch } from '../../store/hooks.ts'
import type { AppDispatch } from '../../store/index.ts'
import { sessionCleared, sessionEstablished } from '../../store/slices/auth.slice.ts'
import type { LoginResponseData } from '../../types/auth.type.ts'
import { authKeys } from './auth.keys.ts'
import {
  changeOwnPassword,
  loginAccount,
  logoutAllSessions,
  logoutSession,
  registerAccount,
  updateOwnProfile,
} from './auth.service.ts'

// Lưu cặp token, làm sạch cache cũ và đồng bộ trạng thái phiên sau khi đăng nhập
function persistAuthenticatedSession(
  queryClient: QueryClient,
  dispatch: AppDispatch,
  data: LoginResponseData,
): void {
  bumpAuthSessionEpoch()
  setAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  })
  queryClient.clear()
  queryClient.setQueryData(authKeys.me(), data.user)
  dispatch(sessionEstablished())
}

// Xóa token, dọn sạch toàn bộ cache và đặt lại trạng thái phiên đăng nhập
function clearAuthenticatedSession(queryClient: QueryClient, dispatch: AppDispatch): void {
  bumpAuthSessionEpoch()
  clearAuthTokens()
  queryClient.clear()
  dispatch(sessionCleared())
}

// Mutation đăng nhập tài khoản
export function useLoginMutation() {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: loginAccount,
    onSuccess: (response) => {
      persistAuthenticatedSession(queryClient, dispatch, response.data)
    },
  })
}

// Mutation đăng ký tài khoản mới (chưa tự đăng nhập, điều hướng sang trang đăng nhập)
export function useRegisterMutation() {
  return useMutation({
    mutationFn: registerAccount,
  })
}

// Mutation cập nhật hồ sơ cá nhân
export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateOwnProfile,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(authKeys.me(), updatedUser)
    },
  })
}

// Mutation đổi mật khẩu và đăng xuất phiên hiện tại
export function useChangePasswordMutation() {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: changeOwnPassword,
    onSuccess: () => {
      clearAuthenticatedSession(queryClient, dispatch)
    },
  })
}

// Mutation đăng xuất phiên hiện tại
export function useLogoutMutation() {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: logoutSession,
    onSettled: () => {
      clearAuthenticatedSession(queryClient, dispatch)
    },
  })
}

// Mutation đăng xuất khỏi tất cả thiết bị
export function useLogoutAllMutation() {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: logoutAllSessions,
    onSettled: () => {
      clearAuthenticatedSession(queryClient, dispatch)
    },
  })
}
