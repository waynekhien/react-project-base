import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import PageLoading from '../feedback/page-loading.tsx'
import SessionVerifyError from './session-verify-error.tsx'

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
