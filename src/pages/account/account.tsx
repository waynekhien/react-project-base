import { IdcardFilled, LockFilled, SaveFilled } from '@ant-design/icons'
import { PageContainer } from '@ant-design/pro-components'
import type { PageContainerProps } from '@ant-design/pro-components'
import { App, Button } from 'antd'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ACCOUNT_FORM_IDS, AccountTabKey } from '../../constants/account.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useUpdateProfileForm } from '../../hooks/account/use-update-profile-form.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import AccountChangePasswordCard from './components/account-change-password-card.tsx'
import AccountConnectedAccountsCard from './components/account-connected-accounts-card.tsx'
import AccountPersonalInfoCard from './components/account-personal-info-card.tsx'
import AccountProfilePhotoCard from './components/account-profile-photo-card.tsx'
import AccountSessionSecurityCard from './components/account-session-security-card.tsx'
import AccountSetPasswordCard from './components/account-set-password-card.tsx'

function isAccountTabKey(value: string): value is AccountTabKey {
  return value === AccountTabKey.ACCOUNT || value === AccountTabKey.SECURITY
}

function AccountPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ACCOUNT)
  const { message } = App.useApp()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<AccountTabKey>(AccountTabKey.ACCOUNT)
  const { control, isDirty, isSubmitting, onSubmit, onReset } = useUpdateProfileForm(user)

  const accountTabList = useMemo<NonNullable<PageContainerProps['tabList']>>(
    () => [
      {
        key: AccountTabKey.ACCOUNT,
        tab: translate('tabs.account'),
        icon: <IdcardFilled />,
      },
      {
        key: AccountTabKey.SECURITY,
        tab: translate('tabs.security'),
        icon: <LockFilled />,
      },
    ],
    [translate],
  )

  if (!user) {
    return null
  }

  function notifyInDevelopment(): void {
    message.info(translate('actions.inDevelopment'))
  }

  function handleTabChange(nextKey: string): void {
    if (isAccountTabKey(nextKey)) {
      setActiveTab(nextKey)
    }
  }

  return (
    <PageContainer
      title={translateCommon(ROUTE_TITLE_KEYS.ACCOUNT)}
      extra={
        activeTab === AccountTabKey.ACCOUNT ? (
          <div className="flex items-center gap-2">
            <Button
              htmlType="button"
              disabled={!isDirty || isSubmitting}
              onClick={onReset}
            >
              {translate('actions.cancel')}
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              form={ACCOUNT_FORM_IDS.PROFILE}
              icon={<SaveFilled />}
              loading={isSubmitting}
              disabled={!isDirty || isSubmitting}
            >
              {translate('actions.save')}
            </Button>
          </div>
        ) : null
      }
      tabList={accountTabList}
      tabActiveKey={activeTab}
      onTabChange={handleTabChange}
    >
      {activeTab === AccountTabKey.ACCOUNT ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <AccountProfilePhotoCard user={user} onActionClick={notifyInDevelopment} />
            <AccountConnectedAccountsCard hasPassword={user.hasPassword} className="flex-1" />
          </div>

          <div className="lg:col-span-8">
            <AccountPersonalInfoCard
              user={user}
              control={control}
              formId={ACCOUNT_FORM_IDS.PROFILE}
              isSubmitting={isSubmitting}
              onSubmit={onSubmit}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {user.hasPassword ? <AccountChangePasswordCard /> : <AccountSetPasswordCard />}
          </div>

          <div className="lg:col-span-5">
            <AccountSessionSecurityCard />
          </div>
        </div>
      )}
    </PageContainer>
  )
}

export default AccountPage
