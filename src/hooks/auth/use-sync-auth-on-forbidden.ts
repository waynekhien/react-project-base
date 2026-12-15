import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { ROLE_ERROR_CODES } from '../../constants/rbac.constant.ts'
import { parseApiError } from '../../lib/api-error.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'

// Tự đồng bộ lại auth/me khi một query admin nhận 403 resource_forbidden do quyền vừa bị thu hồi
export function useSyncAuthOnForbidden(error: unknown, isError: boolean): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!isError) {
      return
    }

    const apiError = parseApiError(error)
    if (apiError?.errorCode === ROLE_ERROR_CODES.RESOURCE_FORBIDDEN) {
      void queryClient.invalidateQueries({ queryKey: authKeys.me() })
    }
  }, [error, isError, queryClient])
}
