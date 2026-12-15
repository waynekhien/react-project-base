import { PlusCircleFilled, ReloadOutlined } from '@ant-design/icons'
import { PageContainer } from '@ant-design/pro-components'
import { useQuery } from '@tanstack/react-query'
import { App, Button } from 'antd'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PermissionGate from '../../components/auth/permission-gate.tsx'
import ErrorState from '../../components/feedback/error-state.tsx'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { PERMISSION_CODE } from '../../constants/rbac.constant.ts'
import { ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useSyncAuthOnForbidden } from '../../hooks/auth/use-sync-auth-on-forbidden.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import { useRolesFilter } from '../../hooks/role/use-roles-filter.ts'
import { resolveErrorStateCode } from '../../lib/api-error.ts'
import { roleListQueryOptions } from '../../services/role/role.queries.ts'
import type { RoleItem } from '../../types/role.type.ts'
import RoleDetailDrawer from './components/role-detail-drawer.tsx'
import RoleTable from './components/role-table.tsx'
import RoleToolbar from './components/role-toolbar.tsx'

const EMPTY_ROLES: readonly RoleItem[] = []

function RolesPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)
  const { message } = App.useApp()
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null)

  const pageTitle = translateCommon(ROUTE_TITLE_KEYS.ROLES)
  useDocumentTitle(pageTitle)

  const rolesQuery = useQuery(roleListQueryOptions())
  const roles = rolesQuery.data ?? EMPTY_ROLES

  useSyncAuthOnForbidden(rolesQuery.error, rolesQuery.isError)

  const {
    searchQuery,
    roleType,
    filteredRoles,
    totalCount,
    systemCount,
    customCount,
    hasActiveFilters,
    setSearchQuery,
    setRoleType,
    resetFilters,
  } = useRolesFilter(roles)

  const handleViewRole = useCallback((role: RoleItem): void => {
    setSelectedRoleId(role.id)
  }, [])

  const handleCloseDetail = useCallback((): void => {
    setSelectedRoleId(null)
  }, [])

  const notifyMutationInDevelopment = useCallback((): void => {
    message.info(translateCommon('feedback.inDevelopment'))
  }, [message, translateCommon])

  const handleRefresh = useCallback((): void => {
    void rolesQuery.refetch()
  }, [rolesQuery])

  return (
    <PageContainer
      title={pageTitle}
      extra={
        <PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_CREATE]}>
          <Button
            type="primary"
            htmlType="button"
            icon={<PlusCircleFilled />}
            onClick={notifyMutationInDevelopment}
          >
            {translate('actions.create')}
          </Button>
        </PermissionGate>
      }
    >
      {rolesQuery.isError && !rolesQuery.data ? (
        <ErrorState
          code={resolveErrorStateCode(rolesQuery.error)}
          fullScreen={false}
          actions={
            <Button
              type="primary"
              htmlType="button"
              icon={<ReloadOutlined />}
              loading={rolesQuery.isFetching}
              onClick={handleRefresh}
            >
              {translateCommon('actions.retry')}
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          <RoleToolbar
            searchQuery={searchQuery}
            roleType={roleType}
            totalCount={totalCount}
            systemCount={systemCount}
            customCount={customCount}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={rolesQuery.isFetching && !rolesQuery.isPending}
            onSearchChange={setSearchQuery}
            onRoleTypeChange={setRoleType}
            onResetFilters={resetFilters}
            onRefresh={handleRefresh}
          />

          <RoleTable
            roles={filteredRoles}
            totalCount={totalCount}
            isLoading={rolesQuery.isPending}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            onView={handleViewRole}
            onEdit={notifyMutationInDevelopment}
            onDelete={notifyMutationInDevelopment}
          />
        </div>
      )}

      <RoleDetailDrawer
        roleId={selectedRoleId}
        open={selectedRoleId !== null}
        onClose={handleCloseDetail}
        onEdit={notifyMutationInDevelopment}
        onDelete={notifyMutationInDevelopment}
      />
    </PageContainer>
  )
}

export default RolesPage
