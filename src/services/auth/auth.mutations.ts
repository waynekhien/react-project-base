import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { AuthSyncEventType, broadcastAuthSync } from '../../lib/auth-sync.ts'
import { clearAccessToken, setAccessToken } from '../../lib/auth-token.ts'
import { bumpAuthSessionEpoch } from '../../lib/http-client.ts'
import { useAppDispatch } from '../../store/hooks.ts'
import type { AppDispatch } from '../../store/index.ts'
import { sessionCleared, sessionEstablished } from '../../store/slices/auth.slice.ts'
import type { ApiSuccessResponse } from '../../types/api.type.ts'
import type { LoginResponseData } from '../../types/auth.type.ts'
import { authKeys } from './auth.keys.ts'
import {
  changeOwnPassword,
  initOAuthAccountLink,
  loginAccount,
  logoutAllSessions,
  logoutSession,
  registerAccount,
  setAccountPassword,
  unlinkOAuthAccount,
  updateOwnProfile,
} from './auth.service.ts'

export interface LoginMutationCallbacks {
  onSuccess?: (response: ApiSuccessResponse<LoginResponseData>) => void
  onError?: (error: Error) => void
  onSettled?: () => void
}

export interface VoidMutationCallbacks {
  onSuccess?: () => void
  onError?: (error: Error) => void
  onSettled?: () => void
}

// Lưu access token vào RAM, làm sạch cache cũ và đồng bộ trạng thái phiên sau khi đăng nhập
export function persistAuthenticatedSession(
  queryClient: QueryClient,
  dispatch: AppDispatch,
  data: LoginResponseData,
): void {
  bumpAuthSessionEpoch()
  setAccessToken(data.accessToken)
  queryClient.clear()
  queryClient.setQueryData(authKeys.me(), data.user)
  dispatch(sessionEstablished())
  broadcastAuthSync({
    type: AuthSyncEventType.SESSION_ESTABLISHED,
    accessToken: data.accessToken,
  })
}

// Xóa access token khỏi RAM, dọn sạch toàn bộ cache và đặt lại trạng thái phiên đăng nhập
export function clearAuthenticatedSession(queryClient: QueryClient, dispatch: AppDispatch): void {
  bumpAuthSessionEpoch()
  clearAccessToken()
  queryClient.clear()
  dispatch(sessionCleared())
  broadcastAuthSync({ type: AuthSyncEventType.SESSION_CLEARED })
}

// Mutation đăng nhập tài khoản (chạy callbacks trước khi GuestRoute kịp unmount trang đăng nhập)
export function useLoginMutation(callbacks?: LoginMutationCallbacks) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: loginAccount,
    onSuccess: (response) => {
      persistAuthenticatedSession(queryClient, dispatch, response.data)
      callbacks?.onSuccess?.(response)
    },
    onError: (error) => {
      callbacks?.onError?.(error)
    },
    onSettled: () => {
      callbacks?.onSettled?.()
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
    onSuccess: (response) => {
      queryClient.setQueryData(authKeys.me(), response.data)
    },
  })
}

// Mutation đổi mật khẩu và đăng xuất phiên hiện tại
export function useChangePasswordMutation(callbacks?: VoidMutationCallbacks) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: changeOwnPassword,
    onSuccess: () => {
      clearAuthenticatedSession(queryClient, dispatch)
      callbacks?.onSuccess?.()
    },
    onError: (error) => {
      callbacks?.onError?.(error)
    },
    onSettled: () => {
      callbacks?.onSettled?.()
    },
  })
}

// Mutation đăng xuất phiên hiện tại (hook-level callbacks luôn chạy kể cả khi ProtectedRoute unmount layout)
export function useLogoutMutation(callbacks?: VoidMutationCallbacks) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: logoutSession,
    onSuccess: () => {
      callbacks?.onSuccess?.()
    },
    onError: (error) => {
      callbacks?.onError?.(error)
    },
    onSettled: () => {
      clearAuthenticatedSession(queryClient, dispatch)
      callbacks?.onSettled?.()
    },
  })
}

// Mutation đăng xuất khỏi tất cả thiết bị
export function useLogoutAllMutation(callbacks?: VoidMutationCallbacks) {
  const queryClient = useQueryClient()
  const dispatch = useAppDispatch()

  return useMutation({
    mutationFn: logoutAllSessions,
    onSuccess: () => {
      clearAuthenticatedSession(queryClient, dispatch)
      callbacks?.onSuccess?.()
    },
    onError: (error) => {
      callbacks?.onError?.(error)
    },
    onSettled: () => {
      callbacks?.onSettled?.()
    },
  })
}

// Mutation khởi tạo liên kết tài khoản OAuth (trả về authorizationUrl và đặt cookie oauth_state)
export function useLinkOAuthMutation() {
  return useMutation({
    mutationFn: initOAuthAccountLink,
  })
}

// Mutation hủy liên kết tài khoản OAuth và làm mới danh sách tài khoản liên kết
export function useUnlinkOAuthMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: unlinkOAuthAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.oauthAccounts() })
    },
  })
}

// Mutation thiết lập mật khẩu lần đầu cho tài khoản OAuth-only và cập nhật hồ sơ người dùng
export function useSetPasswordMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setAccountPassword,
    onSuccess: (response) => {
      queryClient.setQueryData(authKeys.me(), response.data)
    },
  })
}
