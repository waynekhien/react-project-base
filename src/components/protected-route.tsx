import { LogoutOutlined } from '@ant-design/icons'
import { Button, Result } from 'antd'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { AUTH_SESSION_COPY } from '../constants/auth.constant.ts'
import { ROUTES } from '../constants/routes.constant.ts'
import { useAuth } from '../hooks/auth/use-auth.ts'
import { getApiErrorMessage } from '../lib/api-error.ts'
import PageLoading from './page-loading.tsx'

function ProtectedRoute() {
  const location = useLocation()
  const {
    user,
    isAuthenticated,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
    logout,
    isLoggingOut,
  } = useAuth()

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
            <div className="flex items-center justify-center gap-2">
              <Button
                type="primary"
                htmlType="button"
                loading={isFetching}
                disabled={isLoggingOut}
                onClick={() => void refetch()}
              >
                {AUTH_SESSION_COPY.RETRY_BUTTON}
              </Button>
              <Button
                htmlType="button"
                icon={<LogoutOutlined />}
                loading={isLoggingOut}
                disabled={isFetching}
                onClick={logout}
              >
                {AUTH_SESSION_COPY.LOGOUT_BUTTON}
              </Button>
            </div>
          }
        />
      </main>
    )
  }

  return <Outlet />
}

export default ProtectedRoute
