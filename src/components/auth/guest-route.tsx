import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAppSelector } from '../../store/hooks.ts'
import { AuthSessionStatus } from '../../store/slices/auth.slice.ts'
import PageLoading from '../feedback/page-loading.tsx'

function GuestRoute() {
  const sessionStatus = useAppSelector((state) => state.auth.status)

  if (sessionStatus === AuthSessionStatus.CHECKING) {
    return <PageLoading />
  }

  if (sessionStatus === AuthSessionStatus.AUTHENTICATED) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  return <Outlet />
}

export default GuestRoute
