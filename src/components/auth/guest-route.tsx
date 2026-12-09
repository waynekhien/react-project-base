import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { resolvePostLoginRedirect } from '../../lib/auth-redirect.ts'
import { useAppSelector } from '../../store/hooks.ts'

function GuestRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const location = useLocation()

  if (isAuthenticated) {
    return <Navigate to={resolvePostLoginRedirect(location.state)} replace />
  }

  return <Outlet />
}

export default GuestRoute
