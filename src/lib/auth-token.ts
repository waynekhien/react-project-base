import { toNonEmptyText } from './string.ts'

// Lưu access token thuần trong bộ nhớ RAM (refresh token nằm trong HttpOnly Cookie phía BE)
let inMemoryAccessToken: string | null = null

// Lấy access token hiện tại trong bộ nhớ
export function getAccessToken(): string | null {
  return inMemoryAccessToken
}

// Kiểm tra có đang giữ access token trong bộ nhớ hay không
export function hasAccessToken(): boolean {
  return inMemoryAccessToken !== null
}

// Cập nhật access token mới vào bộ nhớ
export function setAccessToken(accessToken: string): void {
  inMemoryAccessToken = toNonEmptyText(accessToken)
}

// Xóa access token khỏi bộ nhớ
export function clearAccessToken(): void {
  inMemoryAccessToken = null
}
