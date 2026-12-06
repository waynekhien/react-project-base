import BrandLogo from '../../../components/brand-logo.tsx'
import { ENV } from '../../../constants/env.constant.ts'

interface AuthFormHeaderProps {
  title: string
  subtitle: string
}

function AuthFormHeader({ title, subtitle }: AuthFormHeaderProps) {
  return (
    <header className="mb-8 space-y-5">
      <div className="flex items-center gap-2.5">
        <BrandLogo />
        <span className="text-sm leading-6 font-semibold text-heading">{ENV.APP_NAME}</span>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl leading-8 font-semibold tracking-tight text-heading">{title}</h1>
        <p className="text-sm leading-5 text-foreground-muted">{subtitle}</p>
      </div>
    </header>
  )
}

export default AuthFormHeader
