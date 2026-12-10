import { AUTH_ERROR_CODES } from '../constants/auth-validation.constant.ts'
import type { AppDispatch } from '../store/index.ts'
import { sessionBootstrapFailed, sessionCleared } from '../store/slices/auth.slice.ts'
import { getApiErrorMessage, getApiErrorStatusCode, parseApiError } from './api-error.ts'
import { isAuthRejectionError } from './http-client.ts'

// Xử lý lỗi từ bước silent refresh lúc khởi động: phân biệt khách chưa đăng nhập với lỗi mạng/server
export function handleBootstrapRefreshError(
  error: unknown,
  dispatch: AppDispatch,
  onDeactivatedWarning?: (warningMessage: string) => void,
): void {
  if (isAuthRejectionError(error)) {
    dispatch(sessionCleared())

    const apiError = parseApiError(error)
    if (apiError?.errorCode === AUTH_ERROR_CODES.USER_DEACTIVATED) {
      const warningMessage = getApiErrorMessage(error)
      if (warningMessage !== null) {
        onDeactivatedWarning?.(warningMessage)
      }
    }

    return
  }

  dispatch(
    sessionBootstrapFailed({
      message: getApiErrorMessage(error),
      statusCode: getApiErrorStatusCode(error),
    }),
  )
}
