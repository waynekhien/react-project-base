import { DeleteFilled, EditFilled, ReloadOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Drawer, Skeleton, Tag } from 'antd'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import PermissionGate from '../../../components/auth/permission-gate.tsx'
import ErrorState from '../../../components/feedback/error-state.tsx'
import { DATE_FORMATS } from '../../../constants/date.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { PERMISSION_CODE, ROLE_UI_CONFIG } from '../../../constants/rbac.constant.ts'
import { useAuth } from '../../../hooks/auth/use-auth.ts'
import { useSyncAuthOnForbidden } from '../../../hooks/auth/use-sync-auth-on-forbidden.ts'
import { resolveErrorStateCode } from '../../../lib/api-error.ts'
import { formatDate } from '../../../lib/date.ts'
import {
  canDeleteRole,
  getPermissionModuleLabel,
  groupPermissionCodesByModule,
  isDefaultUserRole,
  isProtectedAdminRole,
} from '../../../lib/rbac.ts'
import { toNonEmptyText } from '../../../lib/string.ts'
import {
  permissionListQueryOptions,
  roleDetailQueryOptions,
} from '../../../services/role/role.queries.ts'
import type { PermissionItem, RoleItem } from '../../../types/role.type.ts'
import RoleTypeBadge from './role-type-badge.tsx'

interface ResolvedRolePermission {
  code: string
  name: string | null
  description: string | null
}

interface ResolvedRolePermissionGroup {
  moduleKey: string
  permissions: ResolvedRolePermission[]
}

export interface RoleDetailDrawerProps {
  roleId: string | null
  open: boolean
  onClose: () => void
  onEdit?: (role: RoleItem) => void
  onDelete?: (role: RoleItem) => void
}

function RoleDetailDrawer({
  roleId,
  open,
  onClose,
  onEdit,
  onDelete,
}: RoleDetailDrawerProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)
  const { hasPermission } = useAuth()
  const canReadPermissions = hasPermission(PERMISSION_CODE.PERMISSIONS_READ)

  const roleQuery = useQuery(roleDetailQueryOptions(roleId, open))
  const permissionsQuery = useQuery(permissionListQueryOptions(open && canReadPermissions))
  const role = roleQuery.data

  useSyncAuthOnForbidden(roleQuery.error, roleQuery.isError)

  const permissionGroups = useMemo<ResolvedRolePermissionGroup[]>(() => {
    if (!role) {
      return []
    }

    const permissionByCode = new Map<string, PermissionItem>()
    for (const permission of permissionsQuery.data ?? []) {
      permissionByCode.set(permission.code, permission)
    }

    return groupPermissionCodesByModule(role.permissions).map((group) => ({
      moduleKey: group.moduleKey,
      permissions: group.permissionCodes.map((code) => {
        const detail = permissionByCode.get(code)
        return {
          code,
          name: detail?.name ?? null,
          description: detail?.description ?? null,
        }
      }),
    }))
  }, [permissionsQuery.data, role])

  const canShowEditAction = Boolean(role && onEdit && hasPermission(PERMISSION_CODE.ROLES_UPDATE))
  const canShowDeleteAction = Boolean(
    role && onDelete && canDeleteRole(role) && hasPermission(PERMISSION_CODE.ROLES_DELETE),
  )
  const hasFooterActions = canShowEditAction || canShowDeleteAction
  const descriptionText = role ? toNonEmptyText(role.description) : null

  return (
    <Drawer
      open={open}
      size={ROLE_UI_CONFIG.DETAIL_DRAWER_SIZE}
      destroyOnHidden
      mask={{ blur: true, closable: true }}
      onClose={onClose}
      title={
        role ? (
          <div className="flex flex-wrap items-center gap-2 pr-4">
            <span className="text-base font-semibold leading-6 text-heading">{role.name}</span>
            <RoleTypeBadge isSystem={role.isSystem} />
          </div>
        ) : (
          <span className="text-base font-semibold leading-6 text-heading">
            {translate('detail.title')}
          </span>
        )
      }
      footer={
        hasFooterActions && role ? (
          <div className="flex items-center justify-end gap-2">
            {onDelete && canDeleteRole(role) ? (
              <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_DELETE]}>
                <Button
                  danger
                  htmlType="button"
                  icon={<DeleteFilled />}
                  onClick={() => onDelete(role)}
                >
                  {translate('actions.delete')}
                </Button>
              </PermissionGate>
            ) : null}

            {onEdit ? (
              <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_UPDATE]}>
                <Button
                  type="primary"
                  htmlType="button"
                  icon={<EditFilled />}
                  onClick={() => onEdit(role)}
                >
                  {translate('actions.edit')}
                </Button>
              </PermissionGate>
            ) : null}
          </div>
        ) : null
      }
    >
      {roleQuery.isPending ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : roleQuery.isError || !role ? (
        <ErrorState
          code={resolveErrorStateCode(roleQuery.error)}
          fullScreen={false}
          title={translate('detail.loadErrorTitle')}
          actions={
            <Button
              type="primary"
              htmlType="button"
              icon={<ReloadOutlined />}
              loading={roleQuery.isFetching}
              onClick={() => void roleQuery.refetch()}
            >
              {translateCommon('actions.retry')}
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {isProtectedAdminRole(role) ? (
            <Alert
              type="info"
              showIcon
              title={translate('detail.adminSystemNoticeTitle')}
              description={translate('detail.adminSystemNoticeDescription')}
            />
          ) : isDefaultUserRole(role) ? (
            <Alert
              type="info"
              showIcon
              title={translate('detail.userDefaultNoticeTitle')}
              description={translate('detail.userDefaultNoticeDescription')}
            />
          ) : null}

          <section className="rounded-lg border border-default bg-surface p-4">
            <h3 className="m-0 text-sm font-semibold leading-5 text-heading">
              {translate('detail.overviewTitle')}
            </h3>

            <dl className="mt-3 mb-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-foreground-muted">
                  {translate('detail.codeLabel')}
                </dt>
                <dd className="mt-1 mb-0">
                  <code className="rounded-sm border border-subtle bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-heading">
                    {role.code}
                  </code>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-foreground-muted">
                  {translate('detail.typeLabel')}
                </dt>
                <dd className="mt-1 mb-0">
                  <RoleTypeBadge isSystem={role.isSystem} />
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-foreground-muted">
                  {translate('detail.createdAtLabel')}
                </dt>
                <dd className="mt-1 mb-0 font-mono text-xs tabular-nums text-foreground">
                  {formatDate(role.createdAt, DATE_FORMATS.DISPLAY_DATE_TIME)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-foreground-muted">
                  {translate('detail.updatedAtLabel')}
                </dt>
                <dd className="mt-1 mb-0 font-mono text-xs tabular-nums text-foreground">
                  {formatDate(role.updatedAt, DATE_FORMATS.DISPLAY_DATE_TIME)}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-foreground-muted">
                  {translate('detail.descriptionLabel')}
                </dt>
                <dd className="mt-1 mb-0 text-sm leading-5 text-foreground-secondary">
                  {descriptionText ?? (
                    <span className="text-foreground-subtle">
                      {translate('detail.noDescription')}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="m-0 text-sm font-semibold leading-5 text-heading">
              {translate('detail.assignedPermissionsTitle', { count: role.permissions.length })}
            </h3>

            {permissionGroups.length === 0 ? (
              <div className="rounded-lg border border-dashed border-default bg-surface-subtle/60 px-4 py-6 text-center text-sm text-foreground-muted">
                {translate('detail.emptyPermissions')}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {permissionGroups.map((group) => (
                  <div
                    key={group.moduleKey}
                    className="rounded-lg border border-default bg-surface-subtle/60 p-3.5"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-heading">
                        {getPermissionModuleLabel(group.moduleKey, translate)}
                      </span>
                      <Tag className="m-0 font-mono text-xs tabular-nums">
                        {group.permissions.length}
                      </Tag>
                    </div>

                    <div className="flex flex-col gap-2">
                      {group.permissions.map((permission) => (
                        <div
                          key={permission.code}
                          className="rounded-md border border-subtle bg-surface px-3 py-2"
                        >
                          {permission.name ? (
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="text-sm font-medium text-foreground">
                                {permission.name}
                              </span>
                              <code className="font-mono text-xs text-foreground-muted">
                                {permission.code}
                              </code>
                            </div>
                          ) : (
                            <code className="font-mono text-xs font-medium text-heading">
                              {permission.code}
                            </code>
                          )}

                          {permission.description ? (
                            <p className="mt-1 mb-0 text-xs leading-4 text-foreground-muted">
                              {permission.description}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Drawer>
  )
}

export default RoleDetailDrawer
