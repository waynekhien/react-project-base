import { IdcardFilled, LockFilled, SaveFilled } from '@ant-design/icons'
import { PageContainer } from '@ant-design/pro-components'
import type { PageContainerProps } from '@ant-design/pro-components'
import { App, Button } from 'antd'
import { useState } from 'react'
import {
  ACCOUNT_FORM_IDS,
  ACCOUNT_PAGE_COPY,
  AccountTabKey,
} from '../../constants/account.constant.ts'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useUpdateProfileForm } from '../../hooks/account/use-update-profile-form.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import AccountChangePasswordCard from './components/account-change-password-card.tsx'
import AccountConnectedAccountsCard from './components/account-connected-accounts-card.tsx'
import AccountPersonalInfoCard from './components/account-personal-info-card.tsx'
import AccountProfilePhotoCard from './components/account-profile-photo-card.tsx'
import AccountSessionSecurityCard from './components/account-session-security-card.tsx'

const ACCOUNT_TAB_LIST: NonNullable<PageContainerProps['tabList']> = [
  {
    key: AccountTabKey.ACCOUNT,
    tab: ACCOUNT_PAGE_COPY.TAB_ACCOUNT,
    icon: <IdcardFilled />,
  },
  {
    key: AccountTabKey.SECURITY,
    tab: ACCOUNT_PAGE_COPY.TAB_SECURITY,
    icon: <LockFilled />,
  },
]

function isAccountTabKey(value: string): value is AccountTabKey {
  return value === AccountTabKey.ACCOUNT || value === AccountTabKey.SECURITY
}

function AccountPage() {
  const { message } = App.useApp()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<AccountTabKey>(AccountTabKey.ACCOUNT)
  const { control, isDirty, isSubmitting, onSubmit, onReset } = useUpdateProfileForm(user)

  if (!user) {
    return null
  }

  function notifyInDevelopment(): void {
    message.info(ACCOUNT_PAGE_COPY.IN_DEVELOPMENT_MESSAGE)
  }

  function handleTabChange(nextKey: string): void {
    if (isAccountTabKey(nextKey)) {
      setActiveTab(nextKey)
    }
  }

  return (
    <PageContainer
      title={ROUTE_TITLES.ACCOUNT}
      extra={
        activeTab === AccountTabKey.ACCOUNT ? (
          <div className="flex items-center gap-2">
            <Button
              htmlType="button"
              disabled={!isDirty || isSubmitting}
              onClick={onReset}
            >
              {ACCOUNT_PAGE_COPY.CANCEL_BUTTON}
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              form={ACCOUNT_FORM_IDS.PROFILE}
              icon={<SaveFilled />}
              loading={isSubmitting}
              disabled={!isDirty || isSubmitting}
            >
              {ACCOUNT_PAGE_COPY.SAVE_BUTTON}
            </Button>
          </div>
        ) : null
      }
      tabList={ACCOUNT_TAB_LIST}
      tabActiveKey={activeTab}
      onTabChange={handleTabChange}
    >
      {activeTab === AccountTabKey.ACCOUNT ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <AccountProfilePhotoCard user={user} onActionClick={notifyInDevelopment} />
            <AccountConnectedAccountsCard
              onActionClick={notifyInDevelopment}
              className="flex-1"
            />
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
            <AccountChangePasswordCard onSubmitValid={notifyInDevelopment} />
          </div>

          <div className="lg:col-span-5">
            <AccountSessionSecurityCard onLogoutAllClick={notifyInDevelopment} />
          </div>
        </div>
      )}
    </PageContainer>
  )
}

export default AccountPage
