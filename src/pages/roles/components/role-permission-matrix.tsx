import { ReloadOutlined, SearchOutlined } from '@ant-design/icons'
import { Alert, Button, Input, Skeleton } from 'antd'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import EmptySearch from '../../../components/feedback/empty-search.tsx'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { groupPermissionsByModule } from '../../../lib/rbac.ts'
import { filterBySearchQuery } from '../../../lib/string.ts'
import type { PermissionItem } from '../../../types/role.type.ts'
import RolePermissionGroupCard from './role-permission-group-card.tsx'

export interface PermissionMatrixDisabledNotice {
  title: string
  description: string
}

export interface RolePermissionMatrixProps {
  value: readonly string[]
  onChange: (nextCodes: string[]) => void
  permissions: readonly PermissionItem[]
  isLoading: boolean
  isError: boolean
  onRetry?: () => void
  disabled?: boolean
  disabledNotice?: PermissionMatrixDisabledNotice
  canReadPermissions: boolean
}

function RolePermissionMatrix({
  value,
  onChange,
  permissions,
  isLoading,
  isError,
  onRetry,
  disabled = false,
  disabledNotice,
  canReadPermissions,
}: RolePermissionMatrixProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)
  const [searchKeyword, setSearchKeyword] = useState('')

  const selectedCodeSet = useMemo(() => new Set(value), [value])

  const filteredPermissions = useMemo(
    () =>
      filterBySearchQuery(permissions, searchKeyword, (permission) => [
        permission.name,
        permission.code,
        permission.description ?? '',
      ]),
    [permissions, searchKeyword],
  )

  const permissionGroups = useMemo(
    () => groupPermissionsByModule(filteredPermissions),
    [filteredPermissions],
  )

  const selectedInCatalogCount = useMemo(
    () => permissions.filter((permission) => selectedCodeSet.has(permission.code)).length,
    [permissions, selectedCodeSet],
  )

  const isAllFilteredSelected = useMemo(
    () =>
      filteredPermissions.length > 0 &&
      filteredPermissions.every((permission) => selectedCodeSet.has(permission.code)),
    [filteredPermissions, selectedCodeSet],
  )

  const hasAnyFilteredSelected = useMemo(
    () => filteredPermissions.some((permission) => selectedCodeSet.has(permission.code)),
    [filteredPermissions, selectedCodeSet],
  )

  const handleTogglePermission = useCallback(
    (permissionCode: string, checked: boolean): void => {
      const nextSet = new Set(value)
      if (checked) {
        nextSet.add(permissionCode)
      } else {
        nextSet.delete(permissionCode)
      }

      onChange([...nextSet].sort((firstCode, secondCode) => firstCode.localeCompare(secondCode)))
    },
    [onChange, value],
  )

  const handleToggleGroup = useCallback(
    (groupPermissions: readonly PermissionItem[], checked: boolean): void => {
      const nextSet = new Set(value)
      for (const permission of groupPermissions) {
        if (checked) {
          nextSet.add(permission.code)
        } else {
          nextSet.delete(permission.code)
        }
      }

      onChange([...nextSet].sort((firstCode, secondCode) => firstCode.localeCompare(secondCode)))
    },
    [onChange, value],
  )

  const handleSelectAllFiltered = useCallback((): void => {
    handleToggleGroup(filteredPermissions, true)
  }, [filteredPermissions, handleToggleGroup])

  const handleDeselectAllFiltered = useCallback((): void => {
    handleToggleGroup(filteredPermissions, false)
  }, [filteredPermissions, handleToggleGroup])

  if (!canReadPermissions) {
    return (
      <Alert
        type="warning"
        showIcon
        title={translate('form.missingPermissionsReadTitle')}
        description={translate('form.missingPermissionsReadNotice')}
      />
    )
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border border-default bg-surface p-4">
        <Skeleton active paragraph={{ rows: 5 }} />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-default bg-surface-subtle p-4">
        <p className="m-0 text-sm text-foreground-muted">
          {translate('form.permissionsLoadError')}
        </p>
        {onRetry ? (
          <Button
            htmlType="button"
            size="small"
            icon={<ReloadOutlined />}
            onClick={onRetry}
          >
            {translateCommon('actions.retry')}
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {disabledNotice ? (
        <Alert
          type="info"
          showIcon
          title={disabledNotice.title}
          description={disabledNotice.description}
        />
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Input
          allowClear
          value={searchKeyword}
          placeholder={translate('form.permissionsSearchPlaceholder')}
          aria-label={translate('form.permissionsSearchAriaLabel')}
          prefix={<SearchOutlined className="text-foreground-subtle" />}
          className="w-full sm:max-w-xs"
          onChange={(event) => setSearchKeyword(event.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <span className="text-xs font-semibold tabular-nums text-foreground-muted">
            {translate('form.selectedSummary', {
              selected: selectedInCatalogCount,
              total: permissions.length,
            })}
          </span>

          {!disabled && filteredPermissions.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <Button
                htmlType="button"
                size="small"
                disabled={isAllFilteredSelected}
                onClick={handleSelectAllFiltered}
              >
                {translate('actions.selectAll')}
              </Button>
              <Button
                htmlType="button"
                size="small"
                disabled={!hasAnyFilteredSelected}
                onClick={handleDeselectAllFiltered}
              >
                {translate('actions.deselectAll')}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {permissionGroups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-default bg-surface-subtle/50 p-4">
          <EmptySearch title={translate('form.emptyPermissionsSearch')} className="py-3" />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {permissionGroups.map((group) => (
            <RolePermissionGroupCard
              key={group.moduleKey}
              group={group}
              selectedCodes={selectedCodeSet}
              disabled={disabled}
              onTogglePermission={handleTogglePermission}
              onToggleGroup={handleToggleGroup}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default RolePermissionMatrix
