import { ProCard } from '@ant-design/pro-components'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import SocialProviderIcon from '../../../components/common/social-provider-icon.tsx'
import { CONNECTED_ACCOUNT_ITEMS } from '../../../constants/account.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { cn } from '../../../lib/cn.ts'

interface AccountConnectedAccountsCardProps {
  onActionClick: () => void
  className?: string
}

function AccountConnectedAccountsCard({
  onActionClick,
  className,
}: AccountConnectedAccountsCardProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)

  return (
    <ProCard variant="outlined" className={cn('shadow-sm', className)}>
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {translate('connected.title')}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {translate('connected.subtitle')}
        </p>
      </div>

      <div className="mt-4 divide-y divide-subtle">
        {CONNECTED_ACCOUNT_ITEMS.map((provider) => (
          <div
            key={provider.id}
            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-default bg-surface-subtle">
                <SocialProviderIcon
                  src={provider.iconSrc}
                  isMonochrome={provider.isMonochromeIcon}
                  className="size-4"
                />
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-sm font-semibold leading-5 text-heading">
                  {provider.name}
                </p>
                <p className="m-0 truncate text-xs leading-4 text-foreground-muted">
                  {translate('connected.notConnected')}
                </p>
              </div>
            </div>

            <Button htmlType="button" size="small" onClick={onActionClick}>
              {translate('connected.connect')}
            </Button>
          </div>
        ))}
      </div>
    </ProCard>
  )
}

export default AccountConnectedAccountsCard
