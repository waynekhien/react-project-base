import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import PageLoading from '../feedback/page-loading.tsx'
import SessionVerifyError from './session-verify-error.tsx'

function ProtectedRoute() {
  const {
    user,
    isAuthenticated,
    isCheckingSession,
    isBootstrapError,
    bootstrapErrorMessage,
    bootstrapErrorStatusCode,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
    retrySessionBootstrap,
    logout,
    isLoggingOut,
  } = useAuth()

  if (isCheckingSession) {
    return <PageLoading />
  }

  if (isBootstrapError) {
    return (
      <SessionVerifyError
        error={null}
        fallbackStatusCode={bootstrapErrorStatusCode}
        fallbackMessage={bootstrapErrorMessage}
        isRetrying={isCheckingSession}
        isLoggingOut={isLoggingOut}
        onRetry={retrySessionBootstrap}
        onLogout={logout}
      />
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (isPending && !user) {
    return <PageLoading />
  }

  if (isError && !user) {
    return (
      <SessionVerifyError
        error={error}
        isRetrying={isFetching}
        isLoggingOut={isLoggingOut}
        onRetry={() => void refetch()}
        onLogout={logout}
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
