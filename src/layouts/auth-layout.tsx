import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AuthIllustration from '../components/auth/auth-illustration.tsx'
import PageLoading from '../components/feedback/page-loading.tsx'
import { getAuthPageIllustration } from '../constants/auth.constant.ts'

function AuthLayout() {
  const { pathname } = useLocation()
  const illustration = getAuthPageIllustration(pathname)

  return (
    <div className="grid min-h-screen grid-cols-1 bg-surface md:grid-cols-2">
      <aside className="hidden items-center justify-center border-r border-default bg-surface-subtle p-[5%] md:flex">
        {illustration && <AuthIllustration src={illustration.src} alt={illustration.alt} />}
      </aside>

      <main className="flex min-h-screen items-center justify-center bg-surface px-6 py-8 sm:px-8 md:px-[5%] md:py-10">
        <div className="w-full max-w-lg md:w-[92%] md:max-w-none lg:w-[82%] xl:w-[70%]">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
