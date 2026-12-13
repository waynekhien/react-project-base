import { useCallback } from 'react'
import { OAuthProvider } from '../../types/auth.type.ts'
import { useOAuthRedirect } from './use-oauth-redirect.ts'

export interface UseGoogleAuthResult {
  isRedirecting: boolean
  handleGoogleAuthClick: () => void
}

export function useGoogleAuth(): UseGoogleAuthResult {
  const { redirectingProvider, startRedirect } = useOAuthRedirect()

  const handleGoogleAuthClick = useCallback(() => {
    startRedirect(OAuthProvider.GOOGLE)
  }, [startRedirect])

  return {
    isRedirecting: redirectingProvider === OAuthProvider.GOOGLE,
    handleGoogleAuthClick,
  }
}
