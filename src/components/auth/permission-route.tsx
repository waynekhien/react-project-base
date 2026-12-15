import { HomeFilled } from '@ant-design/icons'
import { Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'
import { ErrorStateCode } from '../../constants/illustration.constant.ts'
import { PermissionMatchMode } from '../../constants/rbac.constant.ts'
import { ROUTES } from '../../constants/routes.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import { canAccessByRbac } from '../../lib/rbac.ts'
import type { RbacAccessRequirements } from '../../lib/rbac.ts'
import ErrorState from '../feedback/error-state.tsx'

export type PermissionRouteProps = RbacAccessRequirements

function PermissionRoute({
  requiredRoles,
  requiredPermissions,
  matchMode = PermissionMatchMode.ALL,
}: PermissionRouteProps) {
  const { t: translate } = useTranslation()
  const { user } = useAuth()
  const isAllowed = canAccessByRbac(user, {
    requiredRoles,
    requiredPermissions,
    matchMode,
  })

  if (!isAllowed) {
    return (
      <ErrorState
        code={ErrorStateCode.FORBIDDEN}
        fullScreen={false}
        actions={
          <Link to={ROUTES.HOME}>
            <Button type="primary" size="large" icon={<HomeFilled />}>
              {translate('actions.backHome')}
            </Button>
          </Link>
        }
      />
    )
  }

  return <Outlet />
}

export default PermissionRoute
