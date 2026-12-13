import { ProCard } from '@ant-design/pro-components'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Skeleton } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ConfirmModal from '../../../components/feedback/confirm-modal.tsx'
import {
  CONNECTED_ACCOUNT_ITEMS,
  type ConnectedAccountItem,
} from '../../../constants/account.constant.ts'
import { AUTH_ERROR_CODES } from '../../../constants/auth-validation.constant.ts'
import { ConfirmModalVariant } from '../../../constants/confirm-modal.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { getAuthErrorMessage, parseApiError } from '../../../lib/api-error.ts'
import { cn } from '../../../lib/cn.ts'
import { authKeys } from '../../../services/auth/auth.keys.ts'
import {
  useLinkOAuthMutation,
  useUnlinkOAuthMutation,
} from '../../../services/auth/auth.mutations.ts'
import {
  oauthAccountsQueryOptions,
  oauthProvidersQueryOptions,
} from '../../../services/auth/auth.queries.ts'
import type { OAuthProvider } from '../../../types/auth.type.ts'
import AccountConnectedAccountItem from './account-connected-account-item.tsx'

interface AccountConnectedAccountsCardProps {
  hasPassword: boolean
  className?: string
}

function AccountConnectedAccountsCard({
  hasPassword,
  className,
}: AccountConnectedAccountsCardProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { t: translateAuth } = useTranslation(I18N_NAMESPACES.AUTH)
  const { message } = App.useApp()
  const queryClient = useQueryClient()

  const {
    data: connectedAccounts = [],
    isPending: isAccountsPending,
    isError: isAccountsError,
    refetch: refetchConnectedAccounts,
  } = useQuery(oauthAccountsQueryOptions())
  const { data: enabledProviders = [], isPending: isProvidersPending } =
    useQuery(oauthProvidersQueryOptions())

  const { mutate: linkOAuth, isPending: isLinking } = useLinkOAuthMutation()
  const { mutate: unlinkOAuth, isPending: isUnlinking } = useUnlinkOAuthMutation()

  const [linkingProvider, setLinkingProvider] = useState<OAuthProvider | null>(null)
  const [unlinkTarget, setUnlinkTarget] = useState<ConnectedAccountItem | null>(null)

  useEffect(() => {
    const handlePageShow = () => {
      setLinkingProvider(null)
    }

    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])

  const isInitialLoading = isAccountsPending || isProvidersPending
  const canUnlink = hasPassword || connectedAccounts.length > 1
  const isBusy = linkingProvider !== null || isLinking || isUnlinking
  const connectedByProvider = new Map(
    connectedAccounts.map((account) => [account.provider, account]),
  )

  function handleConnect(provider: OAuthProvider): void {
    if (isBusy) {
      return
    }

    setLinkingProvider(provider)
    linkOAuth(provider, {
      onSuccess: (response) => {
        window.location.assign(response.data.authorizationUrl)
      },
      onError: (error) => {
        setLinkingProvider(null)
        const apiError = parseApiError(error)
        if (apiError?.errorCode === AUTH_ERROR_CODES.OAUTH_PROVIDER_ALREADY_LINKED) {
          void queryClient.invalidateQueries({ queryKey: authKeys.oauthAccounts() })
        }

        message.error(getAuthErrorMessage(error, translateAuth('oauth.errors.default')))
      },
    })
  }

  function handleConfirmDisconnect(): void {
    if (unlinkTarget === null || isUnlinking) {
      return
    }

    const targetItem = unlinkTarget
    unlinkOAuth(targetItem.id, {
      onSuccess: () => {
        setUnlinkTarget(null)
        message.success(translate('connected.unlinkSuccess', { provider: targetItem.name }))
      },
      onError: (error) => {
        setUnlinkTarget(null)
        const apiError = parseApiError(error)
        if (
          apiError?.errorCode === AUTH_ERROR_CODES.OAUTH_ACCOUNT_NOT_LINKED ||
          apiError?.errorCode === AUTH_ERROR_CODES.OAUTH_CANNOT_UNLINK_LAST_METHOD
        ) {
          void queryClient.invalidateQueries({ queryKey: authKeys.oauthAccounts() })
          void queryClient.invalidateQueries({ queryKey: authKeys.me() })
        }

        message.error(getAuthErrorMessage(error, translateAuth('oauth.errors.default')))
      },
    })
  }

  return (
    <>
      <ProCard variant="outlined" className={cn('shadow-sm', className)}>
        <div>
          <h2 className="m-0 text-base font-semibold leading-6 text-heading">
            {translate('connected.title')}
          </h2>
          <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
            {translate('connected.subtitle')}
          </p>
        </div>

        {isInitialLoading ? (
          <Skeleton active title={false} paragraph={{ rows: 2 }} className="mt-4" />
        ) : isAccountsError ? (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-default bg-surface-subtle p-3">
            <p className="m-0 text-xs leading-4 text-foreground-muted">
              {translateCommon('errors.500.title')}
            </p>
            <Button
              htmlType="button"
              size="small"
              className="shrink-0"
              onClick={() => void refetchConnectedAccounts()}
            >
              {translateCommon('actions.retry')}
            </Button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-subtle">
            {CONNECTED_ACCOUNT_ITEMS.map((item) => (
              <AccountConnectedAccountItem
                key={item.id}
                item={item}
                connectedAccount={connectedByProvider.get(item.id)}
                isEnabled={enabledProviders.includes(item.id)}
                canUnlink={canUnlink}
                isConnecting={linkingProvider === item.id}
                isDisconnecting={isUnlinking && unlinkTarget?.id === item.id}
                isBusy={isBusy}
                onConnect={handleConnect}
                onDisconnect={setUnlinkTarget}
              />
            ))}
          </div>
        )}
      </ProCard>

      <ConfirmModal
        open={unlinkTarget !== null}
        title={translate('connected.unlinkConfirmTitle', { provider: unlinkTarget?.name ?? '' })}
        subtitle={translate('connected.unlinkConfirmSubtitle', {
          provider: unlinkTarget?.name ?? '',
        })}
        variant={ConfirmModalVariant.DANGER}
        confirmText={translate('connected.unlink')}
        confirmLoading={isUnlinking}
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setUnlinkTarget(null)}
      />
    </>
  )
}

export default AccountConnectedAccountsCard
