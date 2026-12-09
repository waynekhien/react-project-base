import { App } from 'antd'
import { useCallback } from 'react'
import { AUTH_SOCIAL_COPY } from '../../constants/auth.constant.ts'

export interface UseGoogleAuthResult {
  handleGoogleAuthClick: () => void
}

export function useGoogleAuth(): UseGoogleAuthResult {
  const { message } = App.useApp()

  const handleGoogleAuthClick = useCallback(() => {
    message.info(AUTH_SOCIAL_COPY.GOOGLE_IN_DEVELOPMENT_MESSAGE)
  }, [message])

  return { handleGoogleAuthClick }
}
