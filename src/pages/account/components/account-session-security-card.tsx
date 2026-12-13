import { RightSquareFilled } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ConfirmModal from '../../../components/feedback/confirm-modal.tsx'
import { ConfirmModalVariant } from '../../../constants/confirm-modal.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { APP_ILLUSTRATIONS } from '../../../constants/illustration.constant.ts'
import { useAuth } from '../../../hooks/auth/use-auth.ts'
import { useThemedSvgSrc } from '../../../hooks/theme/use-themed-svg-src.ts'

function AccountSessionSecurityCard() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { logoutAll, isLoggingOut } = useAuth()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const themedIllustrationSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.SESSION_SECURITY.src)

  return (
    <>
      <ProCard
        variant="outlined"
        className="flex h-full flex-col bg-surface-gradient shadow-sm"
        classNames={{ body: 'flex flex-1 flex-col' }}
      >
        <div>
          <h2 className="m-0 text-base font-semibold leading-6 text-heading">
            {translate('security.sessionsTitle')}
          </h2>
          <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
            {translate('security.sessionsSubtitle')}
          </p>
        </div>

        <div className="my-auto flex items-center justify-center py-3">
          <img
            src={themedIllustrationSrc}
            alt={translateCommon(APP_ILLUSTRATIONS.SESSION_SECURITY.altKey)}
            className="h-auto w-full max-w-96 select-none object-contain"
          />
        </div>

        <div className="flex justify-center">
          <Button
            danger
            htmlType="button"
            icon={<RightSquareFilled />}
            disabled={isLoggingOut}
            onClick={() => setIsConfirmOpen(true)}
          >
            {translate('security.logoutAllButton')}
          </Button>
        </div>
      </ProCard>

      <ConfirmModal
        open={isConfirmOpen}
        title={translate('security.logoutAllConfirmTitle')}
        subtitle={translate('security.logoutAllConfirmSubtitle')}
        variant={ConfirmModalVariant.DANGER}
        confirmLoading={isLoggingOut}
        onConfirm={logoutAll}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}

export default AccountSessionSecurityCard
