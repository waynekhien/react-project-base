import { RightSquareFilled } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import type { ProCardProps } from '@ant-design/pro-components'
import { Button } from 'antd'
import { ACCOUNT_SECURITY_COPY } from '../../../constants/account.constant.ts'
import { APP_ILLUSTRATIONS } from '../../../constants/illustration.constant.ts'
import { useThemedSvgSrc } from '../../../hooks/theme/use-themed-svg-src.ts'

const SESSION_CARD_CLASS_NAMES: ProCardProps['classNames'] = {
  body: 'flex flex-1 flex-col',
}

interface AccountSessionSecurityCardProps {
  onLogoutAllClick: () => void
}

function AccountSessionSecurityCard({ onLogoutAllClick }: AccountSessionSecurityCardProps) {
  const themedIllustrationSrc = useThemedSvgSrc(APP_ILLUSTRATIONS.SESSION_SECURITY.src)

  return (
    <ProCard
      variant="outlined"
      className="flex h-full flex-col shadow-sm"
      classNames={SESSION_CARD_CLASS_NAMES}
    >
      <div>
        <h2 className="m-0 text-base font-semibold leading-6 text-heading">
          {ACCOUNT_SECURITY_COPY.SESSIONS_TITLE}
        </h2>
        <p className="mt-0.5 mb-0 text-xs leading-4 text-foreground-muted">
          {ACCOUNT_SECURITY_COPY.SESSIONS_SUBTITLE}
        </p>
      </div>

      <div className="my-auto flex items-center justify-center py-3">
        <img
          src={themedIllustrationSrc}
          alt={APP_ILLUSTRATIONS.SESSION_SECURITY.alt}
          className="h-auto w-full max-w-96 select-none object-contain"
        />
      </div>

      <div className="flex justify-center">
        <Button
          danger
          htmlType="button"
          icon={<RightSquareFilled />}
          onClick={onLogoutAllClick}
        >
          {ACCOUNT_SECURITY_COPY.LOGOUT_ALL_BUTTON}
        </Button>
      </div>
    </ProCard>
  )
}

export default AccountSessionSecurityCard
