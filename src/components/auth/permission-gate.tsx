import type { ReactNode } from 'react'
import { PermissionMatchMode } from '../../constants/rbac.constant.ts'
import { useAuth } from '../../hooks/auth/use-auth.ts'
import { canAccessByRbac } from '../../lib/rbac.ts'
import type { RbacAccessRequirements } from '../../lib/rbac.ts'

export interface PermissionGateProps extends RbacAccessRequirements {
  fallback?: ReactNode
  children: ReactNode
}

function PermissionGate({
  requiredRoles,
  requiredPermissions,
  matchMode = PermissionMatchMode.ALL,
  fallback = null,
  children,
}: PermissionGateProps) {
  const { user } = useAuth()
  const isAllowed = canAccessByRbac(user, {
    requiredRoles,
    requiredPermissions,
    matchMode,
  })

  return isAllowed ? children : fallback
}

export default PermissionGate
