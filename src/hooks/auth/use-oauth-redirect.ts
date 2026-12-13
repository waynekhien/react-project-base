import { useCallback, useEffect, useState } from 'react'
import { startOAuthLogin } from '../../lib/oauth.ts'
import type { OAuthProvider } from '../../types/auth.type.ts'

export interface UseOAuthRedirectResult {
  redirectingProvider: OAuthProvider | null
  startRedirect: (provider: OAuthProvider) => void
}

// Quản lý trạng thái chuyển hướng OAuth và tự reset khi người dùng quay lại qua bfcache
export function useOAuthRedirect(): UseOAuthRedirectResult {
  const [redirectingProvider, setRedirectingProvider] = useState<OAuthProvider | null>(null)

  useEffect(() => {
    const handlePageShow = () => {
      setRedirectingProvider(null)
    }

    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])

  const startRedirect = useCallback((provider: OAuthProvider) => {
    setRedirectingProvider(provider)
    startOAuthLogin(provider)
  }, [])

  return { redirectingProvider, startRedirect }
}
