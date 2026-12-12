import { App } from 'antd'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'

export interface UseGoogleAuthResult {
  handleGoogleAuthClick: () => void
}

export function useGoogleAuth(): UseGoogleAuthResult {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { message } = App.useApp()

  const handleGoogleAuthClick = useCallback(() => {
    message.info(translate('social.inDevelopment'))
  }, [message, translate])

  return { handleGoogleAuthClick }
}
