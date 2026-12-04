import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import PageLoading from '../components/page-loading.tsx'

function AuthLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </main>
  )
}

export default AuthLayout
