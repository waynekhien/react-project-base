import { SafetyOutlined, SaveFilled, UserOutlined } from '@ant-design/icons'
import { PageContainer } from '@ant-design/pro-components'
import type { PageContainerProps } from '@ant-design/pro-components'
import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button } from 'antd'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  ACCOUNT_FORM_IDS,
  ACCOUNT_PAGE_COPY,
  AccountTabKey,
} from '../../constants/account.constant.ts'
import { ROUTE_TITLES } from '../../constants/routes.constant.ts'
import { useAuth } from '../../hooks/use-auth.ts'
import { updateProfileSchema } from '../../schemas/auth.schema.ts'
import type { UpdateProfileFormValues } from '../../schemas/auth.schema.ts'
import AccountChangePasswordCard from './components/account-change-password-card.tsx'
import AccountConnectedAccountsCard from './components/account-connected-accounts-card.tsx'
import AccountPersonalInfoCard from './components/account-personal-info-card.tsx'
import AccountProfilePhotoCard from './components/account-profile-photo-card.tsx'
import AccountSessionSecurityCard from './components/account-session-security-card.tsx'

const DEFAULT_PROFILE_VALUES: UpdateProfileFormValues = {
  name: '',
  gender: null,
  phone: '',
  description: '',
}

const ACCOUNT_TAB_LIST: NonNullable<PageContainerProps['tabList']> = [
  {
    key: AccountTabKey.ACCOUNT,
    tab: ACCOUNT_PAGE_COPY.TAB_ACCOUNT,
    icon: <UserOutlined />,
  },
  {
    key: AccountTabKey.SECURITY,
    tab: ACCOUNT_PAGE_COPY.TAB_SECURITY,
    icon: <SafetyOutlined />,
  },
]

function isAccountTabKey(value: string): value is AccountTabKey {
  return value === AccountTabKey.ACCOUNT || value === AccountTabKey.SECURITY
}

function AccountPage() {
  const { message } = App.useApp()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<AccountTabKey>(AccountTabKey.ACCOUNT)

  const profileFormValues = useMemo<UpdateProfileFormValues | undefined>(() => {
    if (!user) {
      return undefined
    }

    return {
      name: user.name,
      gender: user.gender,
      phone: user.phone ?? '',
      description: user.description ?? '',
    }
  }, [user])

  const { control, handleSubmit, reset, formState } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: DEFAULT_PROFILE_VALUES,
    values: profileFormValues,
  })
  const { isDirty, isSubmitting } = formState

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

  const onProfileSubmit = handleSubmit(() => {
    notifyInDevelopment()
  })

  return (
    <PageContainer
      title={ROUTE_TITLES.ACCOUNT}
      extra={
        activeTab === AccountTabKey.ACCOUNT ? (
          <div className="flex items-center gap-2">
            <Button
              htmlType="button"
              disabled={!isDirty || isSubmitting}
              onClick={() => reset()}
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
              onSubmit={onProfileSubmit}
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
