import { Button, Tag, Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import SocialProviderIcon from '../../../components/common/social-provider-icon.tsx'
import type { ConnectedAccountItem } from '../../../constants/account.constant.ts'
import { DATE_FORMATS } from '../../../constants/date.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { formatDate } from '../../../lib/date.ts'
import { toNonEmptyText } from '../../../lib/string.ts'
import type { ConnectedOAuthAccount, OAuthProvider } from '../../../types/auth.type.ts'

interface AccountConnectedAccountItemProps {
  item: ConnectedAccountItem
  connectedAccount?: ConnectedOAuthAccount
  isEnabled: boolean
  canUnlink: boolean
  isConnecting: boolean
  isDisconnecting: boolean
  isBusy: boolean
  onConnect: (provider: OAuthProvider) => void
  onDisconnect: (item: ConnectedAccountItem) => void
}

function AccountConnectedAccountItem({
  item,
  connectedAccount,
  isEnabled,
  canUnlink,
  isConnecting,
  isDisconnecting,
  isBusy,
  onConnect,
  onDisconnect,
}: AccountConnectedAccountItemProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const isConnected = connectedAccount !== undefined
  const providerEmail = isConnected ? toNonEmptyText(connectedAccount.email) : null
  const formattedConnectedDate = isConnected
    ? formatDate(connectedAccount.connectedAt, DATE_FORMATS.DISPLAY_DATE)
    : null
  const connectedAtLabel =
    formattedConnectedDate !== null
      ? translate('connected.connectedAt', { date: formattedConnectedDate })
      : null

  const disconnectButton = (
    <Button
      danger
      htmlType="button"
      size="small"
      className="shrink-0"
      loading={isDisconnecting}
      disabled={!canUnlink || isBusy}
      onClick={() => onDisconnect(item)}
    >
      {translate('connected.unlink')}
    </Button>
  )

  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-default bg-surface-subtle">
          <SocialProviderIcon
            src={item.iconSrc}
            isMonochrome={item.isMonochromeIcon}
            className="size-4"
          />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="m-0 truncate text-sm font-semibold leading-5 text-heading">{item.name}</p>
            {isConnected ? (
              <Tag color="success" className="m-0 shrink-0 text-xs">
                {translate('connected.connected')}
              </Tag>
            ) : null}
          </div>

          {isConnected ? (
            <>
              {providerEmail !== null ? (
                <p
                  title={providerEmail}
                  className="m-0 truncate text-xs leading-4 text-foreground-secondary"
                >
                  {providerEmail}
                </p>
              ) : null}
              {connectedAtLabel !== null ? (
                <p className="m-0 truncate text-xs leading-4 text-foreground-muted">
                  {connectedAtLabel}
                </p>
              ) : null}
            </>
          ) : (
            <p className="m-0 truncate text-xs leading-4 text-foreground-muted">
              {translate(isEnabled ? 'connected.notConnected' : 'connected.unavailable')}
            </p>
          )}
        </div>
      </div>

      {isConnected ? (
        canUnlink ? (
          disconnectButton
        ) : (
          <Tooltip title={translate('connected.cannotUnlinkLastTooltip')}>
            <span className="inline-flex shrink-0">{disconnectButton}</span>
          </Tooltip>
        )
      ) : (
        <Button
          htmlType="button"
          size="small"
          className="shrink-0"
          loading={isConnecting}
          disabled={!isEnabled || isBusy}
          onClick={() => onConnect(item.id)}
        >
          {translate('connected.connect')}
        </Button>
      )}
    </div>
  )
}

export default AccountConnectedAccountItem
