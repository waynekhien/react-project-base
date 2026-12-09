import { App } from 'antd'
import { useCallback } from 'react'
import { AUTH_SOCIAL_COPY } from '../../constants/auth.constant.ts'

export interface UseGithubAuthResult {
  handleGithubAuthClick: () => void
}

export function useGithubAuth(): UseGithubAuthResult {
  const { message } = App.useApp()

  const handleGithubAuthClick = useCallback(() => {
    message.info(AUTH_SOCIAL_COPY.GITHUB_IN_DEVELOPMENT_MESSAGE)
  }, [message])

  return { handleGithubAuthClick }
}
