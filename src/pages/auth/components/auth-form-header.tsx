import BrandLogo from '../../../components/common/brand-logo.tsx'
import { ENV } from '../../../constants/env.constant.ts'

interface AuthFormHeaderProps {
  title: string
  subtitle: string
}

function AuthFormHeader({ title, subtitle }: AuthFormHeaderProps) {
  return (
    <header className="mb-8 flex flex-col items-center space-y-5 text-center">
      <div className="flex items-center justify-center gap-3">
        <BrandLogo className="size-11" />
        <span className="text-lg leading-7 font-semibold tracking-tight text-heading">
          {ENV.APP_NAME}
        </span>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl leading-8 font-semibold tracking-tight text-heading">{title}</h1>
        <p className="text-sm leading-5 text-foreground-muted">{subtitle}</p>
      </div>
    </header>
  )
}

export default AuthFormHeader
