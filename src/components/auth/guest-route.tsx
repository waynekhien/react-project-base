import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAppSelector } from '../../store/hooks.ts'

function GuestRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return <Outlet />
}

export default GuestRoute
