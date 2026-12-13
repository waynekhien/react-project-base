import { ArrowLeftOutlined, ExclamationCircleFilled } from '@ant-design/icons'
import { Button, theme } from 'antd'
import { useNavigate } from 'react-router-dom'
import BrandLogo from '../../../components/common/brand-logo.tsx'
import { ENV } from '../../../constants/env.constant.ts'

interface OAuthCallbackErrorProps {
  title: string
  description: string
  backTo: string
  backLabel: string
}

function OAuthCallbackError({ title, description, backTo, backLabel }: OAuthCallbackErrorProps) {
  const navigate = useNavigate()
  const { token } = theme.useToken()

  const handleBackClick = () => {
    navigate(backTo, { replace: true })
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-canvas p-4">
      <section className="w-full max-w-md rounded-xl border border-default bg-surface p-6 text-center shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <BrandLogo className="size-8" />
          <span className="text-base font-bold tracking-tight text-heading">{ENV.APP_NAME}</span>
        </div>

        <div
          className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border"
          style={{
            backgroundColor: token.colorWarningBg,
            borderColor: token.colorWarningBorder,
            color: token.colorWarning,
          }}
        >
          <ExclamationCircleFilled className="text-xl" />
        </div>

        <h1 className="m-0 text-xl font-semibold tracking-tight text-heading">{title}</h1>
        <p className="mt-2 mb-6 text-sm leading-relaxed text-foreground-muted">{description}</p>

        <Button
          type="primary"
          htmlType="button"
          size="large"
          block
          icon={<ArrowLeftOutlined />}
          onClick={handleBackClick}
        >
          {backLabel}
        </Button>
      </section>
    </main>
  )
}

export default OAuthCallbackError
