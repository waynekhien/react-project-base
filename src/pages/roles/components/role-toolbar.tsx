import { ReloadOutlined, SearchOutlined, UndoOutlined } from '@ant-design/icons'
import { ProCard } from '@ant-design/pro-components'
import { Button, Input, Segmented, Tooltip } from 'antd'
import type { SegmentedOptions } from 'antd/es/segmented'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import { RoleFilterType } from '../../../constants/rbac.constant.ts'

export interface RoleToolbarProps {
  searchQuery: string
  roleType: RoleFilterType
  totalCount: number
  systemCount: number
  customCount: number
  hasActiveFilters: boolean
  isRefreshing: boolean
  onSearchChange: (value: string) => void
  onRoleTypeChange: (value: RoleFilterType) => void
  onResetFilters: () => void
  onRefresh: () => void
}

function RoleToolbar({
  searchQuery,
  roleType,
  totalCount,
  systemCount,
  customCount,
  hasActiveFilters,
  isRefreshing,
  onSearchChange,
  onRoleTypeChange,
  onResetFilters,
  onRefresh,
}: RoleToolbarProps) {
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)

  const roleTypeOptions = useMemo<SegmentedOptions<RoleFilterType>>(
    () => [
      {
        label: translate('filters.typeAll', { count: totalCount }),
        value: RoleFilterType.ALL,
      },
      {
        label: translate('filters.typeSystem', { count: systemCount }),
        value: RoleFilterType.SYSTEM,
      },
      {
        label: translate('filters.typeCustom', { count: customCount }),
        value: RoleFilterType.CUSTOM,
      },
    ],
    [customCount, systemCount, totalCount, translate],
  )

  return (
    <ProCard variant="outlined" className="shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Input
          allowClear
          value={searchQuery}
          placeholder={translate('filters.searchPlaceholder')}
          aria-label={translate('filters.searchAriaLabel')}
          prefix={<SearchOutlined className="text-foreground-subtle" />}
          className="w-full lg:max-w-sm"
          onChange={(event) => onSearchChange(event.target.value)}
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="max-w-full overflow-x-auto">
            <Segmented<RoleFilterType>
              value={roleType}
              options={roleTypeOptions}
              onChange={onRoleTypeChange}
            />
          </div>

          {hasActiveFilters ? (
            <Button htmlType="button" icon={<UndoOutlined />} onClick={onResetFilters}>
              {translate('actions.resetFilters')}
            </Button>
          ) : null}

          <Tooltip title={translate('actions.refresh')}>
            <Button
              htmlType="button"
              icon={<ReloadOutlined spin={isRefreshing} />}
              aria-label={translate('actions.refresh')}
              disabled={isRefreshing}
              onClick={onRefresh}
            />
          </Tooltip>
        </div>
      </div>
    </ProCard>
  )
}

export default RoleToolbar
