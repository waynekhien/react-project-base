import { DesktopOutlined, LogoutOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Divider, Tag } from 'antd'
import { ACCOUNT_SECURITY_COPY } from '../../../constants/account.constant.ts'

interface AccountSessionSecurityCardProps {
  onLogoutAllClick: () => void
}

function AccountSessionSecurityCard({ onLogoutAllClick }: AccountSessionSecurityCardProps) {
  return (
    <ProCard variant="outlined" className="h-full shadow-sm">
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {ACCOUNT_SECURITY_COPY.SESSIONS_TITLE}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {ACCOUNT_SECURITY_COPY.SESSIONS_SUBTITLE}
        </p>
      </div>

      <div className="mt-5 flex items-start justify-between gap-3 rounded-lg border border-default bg-surface-subtle p-3.5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-default bg-surface text-base text-primary">
            <DesktopOutlined />
          </span>
          <div className="min-w-0">
            <p className="m-0 text-sm font-semibold leading-5 text-heading">
              {ACCOUNT_SECURITY_COPY.CURRENT_SESSION_TITLE}
            </p>
            <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
              {ACCOUNT_SECURITY_COPY.CURRENT_SESSION_DESCRIPTION}
            </p>
          </div>
        </div>

        <Tag color="success" className="m-0 shrink-0">
          {ACCOUNT_SECURITY_COPY.CURRENT_SESSION_STATUS}
        </Tag>
      </div>

      <Divider className="my-5" />

      <div>
        <h3 className="m-0 text-sm font-semibold leading-5 text-heading">
          {ACCOUNT_SECURITY_COPY.LOGOUT_ALL_TITLE}
        </h3>
        <p className="mt-1 mb-4 text-xs leading-4 text-foreground-muted">
          {ACCOUNT_SECURITY_COPY.LOGOUT_ALL_DESCRIPTION}
        </p>
        <Button
          danger
          htmlType="button"
          icon={<LogoutOutlined />}
          onClick={onLogoutAllClick}
        >
          {ACCOUNT_SECURITY_COPY.LOGOUT_ALL_BUTTON}
        </Button>
      </div>
    </ProCard>
  )
}

export default AccountSessionSecurityCard
