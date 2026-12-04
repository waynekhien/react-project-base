import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AuthIllustration from '../components/auth-illustration.tsx'
import PageLoading from '../components/page-loading.tsx'
import { getAuthPageIllustration } from '../constants/auth.constant.ts'

function AuthLayout() {
  const { pathname } = useLocation()
  const illustration = getAuthPageIllustration(pathname)

  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface md:grid-cols-2">
      <aside className="hidden items-center justify-center border-r border-default bg-surface-subtle p-8 md:flex lg:p-12">
        {illustration && <AuthIllustration src={illustration.src} alt={illustration.alt} />}
      </aside>

      <main className="flex min-h-screen items-center justify-center bg-surface p-6 sm:p-8 lg:p-12">
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}

export default AuthLayout
