import {
  API_ENDPOINTS,
  getOAuthLinkEndpoint,
  getOAuthUnlinkEndpoint,
} from '../../constants/api.constant.ts'
import { httpClient } from '../../lib/http-client.ts'
import type { ApiSuccessResponse } from '../../types/api.type.ts'
import type {
  ChangePasswordPayload,
  ConnectedOAuthAccount,
  ExchangeOAuthCodePayload,
  LoginPayload,
  LoginResponseData,
  OAuthLinkInitResponseData,
  OAuthProvider,
  OAuthProvidersResponseData,
  RegisterPayload,
  SetPasswordPayload,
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

// Thiết lập mật khẩu lần đầu cho tài khoản tạo qua OAuth (hasPassword = false)
export async function setAccountPassword(
  payload: SetPasswordPayload,
): Promise<ApiSuccessResponse<UserProfile>> {
  const response = await httpClient.post<ApiSuccessResponse<UserProfile>>(
    API_ENDPOINTS.AUTH.SET_PASSWORD,
    payload,
  )
  return response.data
}

// Lấy danh sách nhà cung cấp OAuth đang được bật trên máy chủ
export async function getEnabledOAuthProviders(signal?: AbortSignal): Promise<OAuthProvider[]> {
  const response = await httpClient.get<ApiSuccessResponse<OAuthProvidersResponseData>>(
    API_ENDPOINTS.AUTH.OAUTH_PROVIDERS,
    { signal },
  )
  return response.data.data.providers
}

// Đổi One-Time Exchange Code OAuth lấy access token và đặt HttpOnly Cookie refresh token
export async function exchangeOAuthCode(
  payload: ExchangeOAuthCodePayload,
): Promise<ApiSuccessResponse<LoginResponseData>> {
  const response = await httpClient.post<ApiSuccessResponse<LoginResponseData>>(
    API_ENDPOINTS.AUTH.OAUTH_EXCHANGE,
    payload,
  )
  return response.data
}

// Lấy danh sách tài khoản OAuth đang liên kết của người dùng hiện tại
export async function getConnectedOAuthAccounts(
  signal?: AbortSignal,
): Promise<ConnectedOAuthAccount[]> {
  const response = await httpClient.get<ApiSuccessResponse<ConnectedOAuthAccount[]>>(
    API_ENDPOINTS.AUTH.OAUTH_ACCOUNTS,
    { signal },
  )
  return response.data.data
}

// Khởi tạo luồng liên kết tài khoản OAuth cho người dùng đang đăng nhập
export async function initOAuthAccountLink(
  provider: OAuthProvider,
): Promise<ApiSuccessResponse<OAuthLinkInitResponseData>> {
  const response = await httpClient.post<ApiSuccessResponse<OAuthLinkInitResponseData>>(
    getOAuthLinkEndpoint(provider),
  )
  return response.data
}

// Hủy liên kết tài khoản OAuth của người dùng hiện tại
export async function unlinkOAuthAccount(provider: OAuthProvider): Promise<void> {
  await httpClient.delete(getOAuthUnlinkEndpoint(provider))
}
