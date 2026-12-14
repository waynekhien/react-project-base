import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router-dom'
import AuthIllustration from '../components/auth/auth-illustration.tsx'
import PageLoading from '../components/feedback/page-loading.tsx'
import LanguageSwitcher from '../components/layout/language-switcher.tsx'
import { getAuthPageIllustration } from '../constants/auth.constant.ts'
import { I18N_NAMESPACES } from '../constants/i18n.constant.ts'
import { LanguageSwitcherPlacement } from '../constants/layout.constant.ts'

function AuthLayout() {
  const { t: translate } = useTranslation(I18N_NAMESPACES.AUTH)
  const { pathname } = useLocation()
  const illustration = getAuthPageIllustration(pathname)

  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface md:grid-cols-2">
      <aside className="hidden items-center justify-center border-r border-default bg-surface-gradient p-[5%] md:flex">
        {illustration && <AuthIllustration src={illustration.src} alt={translate(illustration.altKey)} />}
      </aside>

      <main className="relative flex min-h-screen items-center justify-center bg-surface px-6 pt-16 pb-8 sm:px-8 md:px-[5%] md:py-10">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <LanguageSwitcher placement={LanguageSwitcherPlacement.AUTH} />
        </div>

        <div className="w-full max-w-lg md:w-[92%] md:max-w-none lg:w-[82%] xl:w-[70%]">
          <Suspense fallback={<PageLoading fullScreen={false} />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
