import { DeleteFilled, EditFilled, EyeFilled, UndoOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Table, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import PermissionGate from '../../../components/auth/permission-gate.tsx'
import EmptySearch from '../../../components/feedback/empty-search.tsx'
import { DATE_EMPTY_FALLBACK, DATE_FORMATS } from '../../../constants/date.constant.ts'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { PERMISSION_CODE, ROLE_UI_CONFIG } from '../../../constants/rbac.constant.ts'
import { formatDate } from '../../../lib/date.ts'
import {
  canDeleteRole,
  getPermissionModuleLabel,
  groupPermissionCodesByModule,
} from '../../../lib/rbac.ts'
import { toNonEmptyText } from '../../../lib/string.ts'
import type { RoleItem } from '../../../types/role.type.ts'
import RoleTypeBadge from './role-type-badge.tsx'

export interface RoleTableProps {
  roles: readonly RoleItem[]
  totalCount: number
  isLoading: boolean
  hasActiveFilters: boolean
  onResetFilters: () => void
  onView: (role: RoleItem) => void
  onEdit: (role: RoleItem) => void
  onDelete: (role: RoleItem) => void
}

function RoleTable({
  roles,
  totalCount,
  isLoading,
  hasActiveFilters,
  onResetFilters,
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
            <span className="mt-0.5 block font-mono text-xs text-foreground-muted">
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
              <span className="line-clamp-2 max-w-xs text-sm text-foreground-secondary">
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
        render: (permissions: string[]) => {
          const permissionCount = permissions.length
          if (permissionCount === 0) {
            return (
              <span className="text-xs font-medium text-foreground-subtle">
                {translate('table.noPermissions')}
              </span>
            )
          }

          const moduleGroups = groupPermissionCodesByModule(permissions)
          const visibleGroups = moduleGroups.slice(0, ROLE_UI_CONFIG.TABLE_MAX_VISIBLE_MODULES)
          const hiddenGroupCount = moduleGroups.length - visibleGroups.length
          const permissionCountLabel =
            permissionCount === 1
              ? translate('table.permissionCountSingle')
              : translate('table.permissionCountPlural', { count: permissionCount })

          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-xs font-semibold tabular-nums text-heading">
                {permissionCountLabel}
              </span>
              {visibleGroups.map((group) => (
                <Tag key={group.moduleKey} className="m-0 text-xs">
                  {getPermissionModuleLabel(group.moduleKey, translate)}
                </Tag>
              ))}
              {hiddenGroupCount > 0 ? (
                <Tag className="m-0 text-xs tabular-nums">
                  {translate('table.moreModules', { count: hiddenGroupCount })}
                </Tag>
              ) : null}
            </div>
          )
        },
      },
      {
        title: translate('table.columns.updatedAt'),
        dataIndex: 'updatedAt',
        key: 'updatedAt',
        width: 168,
        render: (updatedAt: string) => (
          <span className="whitespace-nowrap font-mono text-xs tabular-nums text-foreground-muted">
            {formatDate(updatedAt, DATE_FORMATS.DISPLAY_DATE_TIME)}
          </span>
        ),
      },
      {
        title: translate('table.columns.actions'),
        key: 'actions',
        align: 'right',
        width: 132,
        render: (_value: unknown, role: RoleItem) => {
          const isDeletable = canDeleteRole(role)

          return (
            <div className="flex items-center justify-end gap-1">
              <Tooltip title={translate('actions.view')}>
                <Button
                  type="text"
                  htmlType="button"
                  size="small"
                  icon={<EyeFilled />}
                  aria-label={translate('actions.view')}
                  onClick={() => onView(role)}
                />
              </Tooltip>

              <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_UPDATE]}>
                <Tooltip title={translate('actions.edit')}>
                  <Button
                    type="text"
                    htmlType="button"
                    size="small"
                    icon={<EditFilled />}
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
                      type="text"
                      danger
                      htmlType="button"
                      size="small"
                      icon={<DeleteFilled />}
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

  const emptyContent = hasActiveFilters ? (
    <div className="flex flex-col items-center gap-3 py-4">
      <EmptySearch
        title={translate('table.emptyFilteredTitle')}
        description={translate('table.emptyFilteredDescription')}
        className="py-2"
      />
      <Button htmlType="button" icon={<UndoOutlined />} onClick={onResetFilters}>
        {translate('actions.resetFilters')}
      </Button>
    </div>
  ) : (
    <EmptySearch title={translate('table.emptyTitle')} />
  )

  return (
    <ProCard variant="outlined" className="shadow-sm">
      {!isLoading && totalCount > 0 ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-medium tabular-nums text-foreground-muted">
            {translate('table.totalSummary', {
              filtered: roles.length,
              total: totalCount,
            })}
          </span>
        </div>
      ) : null}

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
