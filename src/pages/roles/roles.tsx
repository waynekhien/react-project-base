import { DeleteFilled, PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { PageContainer } from '@ant-design/pro-components'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button } from 'antd'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PermissionGate from '../../components/auth/permission-gate.tsx'
import ConfirmModal from '../../components/feedback/confirm-modal.tsx'
import ErrorState from '../../components/feedback/error-state.tsx'
import { ConfirmModalVariant } from '../../constants/confirm-modal.constant.ts'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import {
  PERMISSION_CODE,
  ROLE_ERROR_CODES,
  RoleFormMode,
} from '../../constants/rbac.constant.ts'
import { ROUTE_TITLE_KEYS } from '../../constants/routes.constant.ts'
import { useSyncAuthOnForbidden } from '../../hooks/auth/use-sync-auth-on-forbidden.ts'
import { useDocumentTitle } from '../../hooks/common/use-document-title.ts'
import { useRolesFilter } from '../../hooks/role/use-roles-filter.ts'
import {
  getApiErrorMessage,
  parseApiError,
  resolveErrorStateCode,
} from '../../lib/api-error.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'
import { roleKeys } from '../../services/role/role.keys.ts'
import { useDeleteRoleMutation } from '../../services/role/role.mutations.ts'
import { roleListQueryOptions } from '../../services/role/role.queries.ts'
import type { RoleItem } from '../../types/role.type.ts'
import RoleDetailDrawer from './components/role-detail-drawer.tsx'
import RoleFormDrawer from './components/role-form-drawer.tsx'
import RoleTable from './components/role-table.tsx'
import RoleToolbar from './components/role-toolbar.tsx'

interface RoleFormDrawerState {
  open: boolean
  mode: RoleFormMode
  roleId: string | null
}

const EMPTY_ROLES: readonly RoleItem[] = []

const CLOSED_FORM_DRAWER_STATE: RoleFormDrawerState = {
  open: false,
  mode: RoleFormMode.CREATE,
  roleId: null,
}

function RolesPage() {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)
  const { message } = App.useApp()
  const queryClient = useQueryClient()

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null)
  const [formDrawerState, setFormDrawerState] = useState<RoleFormDrawerState>(
    CLOSED_FORM_DRAWER_STATE,
  )
  const [roleToDelete, setRoleToDelete] = useState<RoleItem | null>(null)

  const pageTitle = translateCommon(ROUTE_TITLE_KEYS.ROLES)
  useDocumentTitle(pageTitle)

  const rolesQuery = useQuery(roleListQueryOptions())
  const { mutate: submitDeleteRole, isPending: isDeletingRole } = useDeleteRoleMutation()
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

  const handleOpenCreate = useCallback((): void => {
    setSelectedRoleId(null)
    setFormDrawerState({
      open: true,
      mode: RoleFormMode.CREATE,
      roleId: null,
    })
  }, [])

  const handleOpenEdit = useCallback((role: RoleItem): void => {
    setSelectedRoleId(null)
    setFormDrawerState({
      open: true,
      mode: RoleFormMode.EDIT,
      roleId: role.id,
    })
  }, [])

  const handleCloseFormDrawer = useCallback((): void => {
    setFormDrawerState((previousState) => ({
      ...previousState,
      open: false,
    }))
  }, [])

  const handleRequestDelete = useCallback((role: RoleItem): void => {
    setRoleToDelete(role)
  }, [])

  const handleCancelDelete = useCallback((): void => {
    if (isDeletingRole) {
      return
    }

    setRoleToDelete(null)
  }, [isDeletingRole])

  const handleConfirmDelete = useCallback((): void => {
    if (roleToDelete === null || isDeletingRole) {
      return
    }

    const targetRole = roleToDelete
    submitDeleteRole(targetRole.id, {
      onSuccess: () => {
        setRoleToDelete(null)
        setSelectedRoleId((currentId) => (currentId === targetRole.id ? null : currentId))
        message.success(translate('deleteModal.success', { name: targetRole.name }))
      },
      onError: (error) => {
        const apiError = parseApiError(error)
        const errorMessage = getApiErrorMessage(error)

        if (apiError?.errorCode === ROLE_ERROR_CODES.ROLE_NOT_FOUND) {
          setRoleToDelete(null)
          setSelectedRoleId((currentId) => (currentId === targetRole.id ? null : currentId))
          void queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
        } else if (apiError?.errorCode === ROLE_ERROR_CODES.SYSTEM_ROLE_PROTECTED) {
          setRoleToDelete(null)
          void queryClient.invalidateQueries({ queryKey: roleKeys.all })
        } else if (apiError?.errorCode === ROLE_ERROR_CODES.RESOURCE_FORBIDDEN) {
          setRoleToDelete(null)
          void queryClient.invalidateQueries({ queryKey: authKeys.me() })
        }

        message.error(errorMessage ?? translateCommon('errors.500.title'))
      },
    })
  }, [isDeletingRole, message, queryClient, roleToDelete, submitDeleteRole, translate, translateCommon])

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
            icon={<PlusOutlined className="icon-stroke-bold text-sm" />}
            className="h-9 rounded-lg px-4 shadow-xs"
            onClick={handleOpenCreate}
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
            isLoading={rolesQuery.isPending}
            hasActiveFilters={hasActiveFilters}
            onView={handleViewRole}
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
          />
        </div>
      )}

      <RoleDetailDrawer
        roleId={selectedRoleId}
        open={selectedRoleId !== null}
        onClose={handleCloseDetail}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

      <RoleFormDrawer
        open={formDrawerState.open}
        mode={formDrawerState.mode}
        roleId={formDrawerState.roleId}
        onClose={handleCloseFormDrawer}
      />

      <ConfirmModal
        open={roleToDelete !== null}
        variant={ConfirmModalVariant.DANGER}
        title={translate('deleteModal.title', { name: roleToDelete?.name ?? '' })}
        subtitle={translate('deleteModal.subtitle', { code: roleToDelete?.code ?? '' })}
        confirmText={translate('deleteModal.confirmText')}
        confirmIcon={<DeleteFilled />}
        confirmLoading={isDeletingRole}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </PageContainer>
  )
}

export default RolesPage
