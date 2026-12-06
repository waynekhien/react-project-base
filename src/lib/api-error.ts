import axios from 'axios'
import type { ApiErrorResponse } from '../types/api.type.ts'

// Kiểm tra giá trị là object thuần (không null, không phải mảng)
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Kiểm tra giá trị là mảng chuỗi
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

// Kiểm tra cấu trúc details lỗi validate theo từng trường
function isValidationDetails(value: unknown): value is Record<string, string[]> {
  if (!isRecord(value)) {
    return false
  }

  return Object.values(value).every((messages) => isStringArray(messages))
}

// Kiểm tra dữ liệu khớp chuẩn ApiErrorResponse từ BE
export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (!isRecord(value)) {
    return false
  }

  if (value.success !== false) {
    return false
  }

  if (typeof value.statusCode !== 'number' || typeof value.errorCode !== 'string') {
    return false
  }

  const hasValidMessage = typeof value.message === 'string' || isStringArray(value.message)
  if (!hasValidMessage) {
    return false
  }

  if (value.details !== undefined && !isValidationDetails(value.details)) {
    return false
  }

  if (value.timestamp !== undefined && typeof value.timestamp !== 'string') {
    return false
  }

  return true
}

// Trích xuất ApiErrorResponse từ lỗi Axios hoặc object lỗi
export function parseApiError(error: unknown): ApiErrorResponse | null {
  if (isApiErrorResponse(error)) {
    return error
  }

  if (!axios.isAxiosError(error)) {
    return null
  }

  const responseData: unknown = error.response?.data
  return isApiErrorResponse(responseData) ? responseData : null
}

// Lấy thông điệp lỗi hiển thị từ BE (dùng fallback nếu không có)
export function getAuthErrorMessage(error: unknown, fallbackMessage: string): string {
  const apiError = parseApiError(error)
  if (apiError === null) {
    return fallbackMessage
  }

  if (typeof apiError.message === 'string') {
    const trimmedMessage = apiError.message.trim()
    if (trimmedMessage.length > 0) {
      return trimmedMessage
    }
  }

  if (Array.isArray(apiError.message)) {
    const nonEmptyMessages = apiError.message
      .map((item) => item.trim())
      .filter((item) => item.length > 0)

    if (nonEmptyMessages.length > 0) {
      return nonEmptyMessages.join(', ')
    }
  }

  return fallbackMessage
}
