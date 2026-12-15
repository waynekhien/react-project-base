import { Checkbox, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { cn } from '../../../lib/cn.ts'
import { getPermissionModuleLabel } from '../../../lib/rbac.ts'
import type { PermissionItem, PermissionModuleGroup } from '../../../types/role.type.ts'

export interface RolePermissionGroupCardProps {
  group: PermissionModuleGroup
  selectedCodes: ReadonlySet<string>
  disabled: boolean
  onTogglePermission: (permissionCode: string, checked: boolean) => void
  onToggleGroup: (permissions: readonly PermissionItem[], checked: boolean) => void
}

function RolePermissionGroupCard({
  group,
  selectedCodes,
  disabled,
  onTogglePermission,
  onToggleGroup,
}: RolePermissionGroupCardProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)

  const totalCount = group.permissions.length
  const selectedCount = group.permissions.filter((permission) =>
    selectedCodes.has(permission.code),
  ).length
  const isAllSelected = totalCount > 0 && selectedCount === totalCount
  const isIndeterminate = selectedCount > 0 && selectedCount < totalCount

  return (
    <div className="overflow-hidden rounded-lg border border-default bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-subtle bg-surface-subtle/70 px-3.5 py-2.5">
        <Checkbox
          checked={isAllSelected}
          indeterminate={isIndeterminate}
          disabled={disabled}
          onChange={(event) => onToggleGroup(group.permissions, event.target.checked)}
        >
          <span className="text-sm font-semibold text-heading">
            {getPermissionModuleLabel(group.moduleKey, translate)}
          </span>
        </Checkbox>

        <Tag
          color={isAllSelected ? 'processing' : 'default'}
          className="m-0 font-mono text-xs tabular-nums"
        >
          {selectedCount}/{totalCount}
        </Tag>
      </div>

      <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
        {group.permissions.map((permission) => (
          <div
            key={permission.code}
            className={cn(
              'rounded-md border px-3 py-2.5 transition-colors',
              selectedCodes.has(permission.code)
                ? 'border-primary/40 bg-primary/5'
                : 'border-subtle bg-surface',
              !disabled && !selectedCodes.has(permission.code) && 'hover:border-strong',
            )}
          >
            <Checkbox
              checked={selectedCodes.has(permission.code)}
              disabled={disabled}
              className="w-full items-start"
              onChange={(event) => onTogglePermission(permission.code, event.target.checked)}
            >
              <span className="block text-sm font-medium leading-5 text-heading">
                {permission.name}
              </span>
              <code className="mt-0.5 block font-mono text-xs text-foreground-muted">
                {permission.code}
              </code>
              {permission.description ? (
                <span className="mt-1 block text-xs leading-4 text-foreground-muted">
                  {permission.description}
                </span>
              ) : null}
            </Checkbox>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RolePermissionGroupCard
