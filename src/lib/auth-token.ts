import { AUTH_TOKEN_STORAGE_KEYS } from '../constants/auth.constant.ts'
import type { AuthTokenPair } from '../types/auth.type.ts'
import { toNonEmptyText } from './string.ts'

// Đọc và chuẩn hóa giá trị token từ localStorage
function readStoredToken(key: string): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  return toNonEmptyText(window.localStorage.getItem(key))
}

// Lấy access token hiện tại
export function getAccessToken(): string | null {
  return readStoredToken(AUTH_TOKEN_STORAGE_KEYS.ACCESS_TOKEN)
}

// Lấy refresh token hiện tại
export function getRefreshToken(): string | null {
  return readStoredToken(AUTH_TOKEN_STORAGE_KEYS.REFRESH_TOKEN)
}

// Kiểm tra đang có token lưu trong trình duyệt hay không
export function hasStoredTokens(): boolean {
  return getAccessToken() !== null || getRefreshToken() !== null
}

// Lưu cặp access token và refresh token vào localStorage
export function setAuthTokens(tokens: AuthTokenPair): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken)
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken)
  } catch (error: unknown) {
    console.error('[auth] Failed to persist authentication tokens:', error)
    throw new Error('Failed to persist authentication tokens to localStorage', { cause: error })
  }
}

// Xóa toàn bộ token xác thực khỏi localStorage
export function clearAuthTokens(): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEYS.ACCESS_TOKEN)
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEYS.REFRESH_TOKEN)
  } catch (error: unknown) {
    console.error('[auth] Failed to clear authentication tokens:', error)
    throw new Error('Failed to clear authentication tokens from localStorage', { cause: error })
  }
}

// Lắng nghe thay đổi token từ các tab khác cùng origin qua storage event
export function subscribeAuthTokenStorageChanges(listener: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => undefined
  }

  const handleStorageChange = (event: StorageEvent): void => {
    if (
      event.key === null ||
      event.key === AUTH_TOKEN_STORAGE_KEYS.ACCESS_TOKEN ||
      event.key === AUTH_TOKEN_STORAGE_KEYS.REFRESH_TOKEN
    ) {
      listener()
    }
  }

  window.addEventListener('storage', handleStorageChange)
  return () => {
    window.removeEventListener('storage', handleStorageChange)
  }
}
