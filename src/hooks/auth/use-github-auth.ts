import { useCallback } from 'react'
import { OAuthProvider } from '../../types/auth.type.ts'
import { useOAuthRedirect } from './use-oauth-redirect.ts'

export interface UseGithubAuthResult {
  isRedirecting: boolean
  handleGithubAuthClick: () => void
}

export function useGithubAuth(): UseGithubAuthResult {
  const { redirectingProvider, startRedirect } = useOAuthRedirect()

  const handleGithubAuthClick = useCallback(() => {
    startRedirect(OAuthProvider.GITHUB)
  }, [startRedirect])

  return {
    isRedirecting: redirectingProvider === OAuthProvider.GITHUB,
    handleGithubAuthClick,
  }
}
