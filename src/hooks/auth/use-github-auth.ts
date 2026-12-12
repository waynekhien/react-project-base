import { App } from 'antd'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'

export interface UseGithubAuthResult {
  handleGithubAuthClick: () => void
}

export function useGithubAuth(): UseGithubAuthResult {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { message } = App.useApp()

  const handleGithubAuthClick = useCallback(() => {
    message.info(translate('social.inDevelopment'))
  }, [message, translate])

  return { handleGithubAuthClick }
}
