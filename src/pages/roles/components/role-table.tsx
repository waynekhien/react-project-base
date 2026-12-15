import { DeleteFilled, EditFilled, EyeFilled } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import PermissionGate from '../../../components/auth/permission-gate.tsx'
import EmptySearch from '../../../components/feedback/empty-search.tsx'
import { DATE_EMPTY_FALLBACK, DATE_FORMATS } from '../../../constants/date.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { PERMISSION_CODE, ROLE_UI_CONFIG } from '../../../constants/rbac.constant.ts'
import { formatDate } from '../../../lib/date.ts'
import { canDeleteRole } from '../../../lib/rbac.ts'
import { toNonEmptyText } from '../../../lib/string.ts'
import type { RoleItem } from '../../../types/role.type.ts'
import RoleTypeBadge from './role-type-badge.tsx'

export interface RoleTableProps {
  roles: readonly RoleItem[]
  isLoading: boolean
  hasActiveFilters: boolean
  onView: (role: RoleItem) => void
  onEdit: (role: RoleItem) => void
  onDelete: (role: RoleItem) => void
}

function RoleTable({
  roles,
  isLoading,
  hasActiveFilters,
  onView,
  onEdit,
  onDelete,
}: RoleTableProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)

  const columns = useMemo<ColumnsType<RoleItem>>(
    () => [
      {
        title: translate('table.columns.role'),
        dataIndex: 'name',
        key: 'role',
        render: (_value: string, role: RoleItem) => (
          <button
            type="button"
            onClick={() => onView(role)}
            className="group block cursor-pointer border-0 bg-transparent p-0 text-left"
          >
            <span className="block text-sm font-semibold text-heading transition-colors group-hover:text-primary">
              {role.name}
            </span>
            <span className="mt-0.5 block text-xs text-foreground-muted">
              {role.code}
            </span>
          </button>
        ),
      },
      {
        title: translate('table.columns.type'),
        dataIndex: 'isSystem',
        key: 'type',
        width: 132,
        render: (isSystem: boolean) => <RoleTypeBadge isSystem={isSystem} />,
      },
      {
        title: translate('table.columns.description'),
        dataIndex: 'description',
        key: 'description',
        render: (description: string | null) => {
          const normalizedDescription = toNonEmptyText(description)
          if (normalizedDescription === null) {
            return <span className="text-sm text-foreground-subtle">{DATE_EMPTY_FALLBACK}</span>
          }

          return (
            <Tooltip title={normalizedDescription}>
              <span className="block max-w-xs truncate text-sm text-foreground-secondary">
                {normalizedDescription}
              </span>
            </Tooltip>
          )
        },
      },
      {
        title: translate('table.columns.permissions'),
        dataIndex: 'permissions',
        key: 'permissions',
        width: 148,
        render: (permissions: string[]) => {
          const permissionCount = permissions.length
          if (permissionCount === 0) {
            return (
              <span className="text-sm text-foreground-subtle">
                {translate('table.noPermissions')}
              </span>
            )
          }

          const permissionCountLabel =
            permissionCount === 1
              ? translate('table.permissionCountSingle')
              : translate('table.permissionCountPlural', { count: permissionCount })

          return (
            <span className="whitespace-nowrap text-sm font-medium tabular-nums text-foreground">
              {permissionCountLabel}
            </span>
          )
        },
      },
      {
        title: translate('table.columns.updatedAt'),
        dataIndex: 'updatedAt',
        key: 'updatedAt',
        width: 200,
        render: (updatedAt: string) => (
          <span className="whitespace-nowrap text-sm tabular-nums text-foreground-secondary">
            {formatDate(updatedAt, DATE_FORMATS.DISPLAY_DATE_TIME)}
          </span>
        ),
      },
      {
        title: translate('table.columns.actions'),
        key: 'actions',
        align: 'right',
        width: 144,
        render: (_value: unknown, role: RoleItem) => {
          const isDeletable = canDeleteRole(role)

          return (
            <div className="flex items-center justify-end gap-1">
              <Tooltip title={translate('actions.view')}>
                <Button
                  color="blue"
                  variant="text"
                  htmlType="button"
                  size="middle"
                  icon={<EyeFilled className="text-base" />}
                  aria-label={translate('actions.view')}
                  onClick={() => onView(role)}
                />
              </Tooltip>

              <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_UPDATE]}>
                <Tooltip title={translate('actions.edit')}>
                  <Button
                    color="green"
                    variant="text"
                    htmlType="button"
                    size="middle"
                    icon={<EditFilled className="text-base" />}
                    aria-label={translate('actions.edit')}
                    onClick={() => onEdit(role)}
                  />
                </Tooltip>
              </PermissionGate>

              <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_DELETE]}>
                <Tooltip
                  title={
                    isDeletable
                      ? translate('actions.delete')
                      : translate('table.systemDeleteTooltip')
                  }
                >
                  <span className="inline-flex">
                    <Button
                      color="danger"
                      variant="text"
                      htmlType="button"
                      size="middle"
                      icon={<DeleteFilled className="text-base" />}
                      aria-label={translate('actions.delete')}
                      disabled={!isDeletable}
                      onClick={() => onDelete(role)}
                    />
                  </span>
                </Tooltip>
              </PermissionGate>
            </div>
          )
        },
      },
    ],
    [onDelete, onEdit, onView, translate],
  )

  const emptyContent = (
    <EmptySearch
      title={
        hasActiveFilters
          ? translate('table.emptyFilteredTitle')
          : translate('table.emptyTitle')
      }
    />
  )

  return (
    <ProCard variant="outlined" className="shadow-sm">
      <Table<RoleItem>
        rowKey="id"
        columns={columns}
        dataSource={[...roles]}
        loading={isLoading}
        scroll={{ x: 'max-content' }}
        locale={{ emptyText: emptyContent }}
        pagination={{
          pageSize: ROLE_UI_CONFIG.TABLE_PAGE_SIZE,
          hideOnSinglePage: true,
          showSizeChanger: false,
        }}
      />
    </ProCard>
  )
}

export default RoleTable
