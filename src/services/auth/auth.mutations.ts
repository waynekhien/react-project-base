import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { clearAuthTokens, setAuthTokens } from '../../lib/auth-token.ts'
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

// Lưu cặp token và cập nhật cache thông tin người dùng sau khi xác thực
function persistAuthenticatedSession(queryClient: QueryClient, data: LoginResponseData): void {
  setAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  })
  queryClient.setQueryData(authKeys.me(), data.user)
}

// Xóa token và dọn sạch toàn bộ cache phiên đăng nhập
function clearAuthenticatedSession(queryClient: QueryClient): void {
  clearAuthTokens()
  queryClient.clear()
}

// Mutation đăng nhập tài khoản
export function useLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: loginAccount,
    onSuccess: (data) => {
      persistAuthenticatedSession(queryClient, data)
    },
  })
}

// Mutation đăng ký tài khoản mới
export function useRegisterMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: registerAccount,
    onSuccess: (data) => {
      persistAuthenticatedSession(queryClient, data)
    },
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

  return useMutation({
    mutationFn: changeOwnPassword,
    onSuccess: () => {
      clearAuthenticatedSession(queryClient)
    },
  })
}

// Mutation đăng xuất phiên hiện tại
export function useLogoutMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logoutSession,
    onSettled: () => {
      clearAuthenticatedSession(queryClient)
    },
  })
}

// Mutation đăng xuất khỏi tất cả thiết bị
export function useLogoutAllMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logoutAllSessions,
    onSettled: () => {
      clearAuthenticatedSession(queryClient)
    },
  })
}
