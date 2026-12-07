import { Button, Result } from 'antd'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AUTH_SESSION_COPY } from '../constants/auth.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import { useAuth } from '../hooks/use-auth.ts'
import { getApiErrorMessage } from '../lib/api-error.ts'
import PageLoading from './page-loading.tsx'

function ProtectedRoute() {
  const location = useLocation()
  const { user, isAuthenticated, isPending, isFetching, isError, error, refetch } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (isPending && !user) {
    return <PageLoading />
  }

  if (isError && !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <Result
          status="error"
          title={AUTH_SESSION_COPY.VERIFY_FAILED_TITLE}
          subTitle={getApiErrorMessage(error) ?? AUTH_SESSION_COPY.VERIFY_FAILED_SUBTITLE}
          extra={
            <Button type="primary" loading={isFetching} onClick={() => void refetch()}>
              {AUTH_SESSION_COPY.RETRY_BUTTON}
            </Button>
          }
        />
      </main>
    )
  }

  return <Outlet />
}

export default ProtectedRoute
