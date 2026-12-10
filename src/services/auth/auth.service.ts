import { API_ENDPOINTS } from '../../constants/api.constant.ts'
import { httpClient } from '../../lib/http-client.ts'
import type { ApiSuccessResponse } from '../../types/api.type.ts'
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponseData,
  RegisterPayload,
  UpdateProfilePayload,
  UserProfile,
} from '../../types/auth.type.ts'

// Đăng ký tài khoản mới (không tạo phiên hay đặt cookie)
export async function registerAccount(
  payload: RegisterPayload,
): Promise<ApiSuccessResponse<UserProfile>> {
  const response = await httpClient.post<ApiSuccessResponse<UserProfile>>(
    API_ENDPOINTS.AUTH.REGISTER,
    payload,
  )
  return response.data
}

// Đăng nhập tài khoản bằng email và mật khẩu
export async function loginAccount(
  payload: LoginPayload,
): Promise<ApiSuccessResponse<LoginResponseData>> {
  const response = await httpClient.post<ApiSuccessResponse<LoginResponseData>>(
    API_ENDPOINTS.AUTH.LOGIN,
    payload,
  )
  return response.data
}

// Lấy thông tin tài khoản đang đăng nhập
export async function getCurrentUser(signal?: AbortSignal): Promise<UserProfile> {
  const response = await httpClient.get<ApiSuccessResponse<UserProfile>>(API_ENDPOINTS.AUTH.ME, {
    signal,
  })
  return response.data.data
}

// Cập nhật thông tin hồ sơ cá nhân
export async function updateOwnProfile(
  payload: UpdateProfilePayload,
): Promise<ApiSuccessResponse<UserProfile>> {
  const response = await httpClient.patch<ApiSuccessResponse<UserProfile>>(
    API_ENDPOINTS.AUTH.ME,
    payload,
  )
  return response.data
}

// Đổi mật khẩu tài khoản hiện tại
export async function changeOwnPassword(payload: ChangePasswordPayload): Promise<void> {
  await httpClient.patch(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload)
}

// Đăng xuất phiên đăng nhập hiện tại (BE đọc refresh token từ HttpOnly Cookie và xóa cookie)
export async function logoutSession(): Promise<void> {
  await httpClient.post(API_ENDPOINTS.AUTH.LOGOUT)
}

// Đăng xuất khỏi tất cả thiết bị
export async function logoutAllSessions(): Promise<void> {
  await httpClient.post(API_ENDPOINTS.AUTH.LOGOUT_ALL)
}
