import { PlusCircleFilled, ReloadOutlined, SaveFilled } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, Drawer, Form, Input, Skeleton } from 'antd'
import { useCallback, useMemo } from 'react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import ErrorState from '../../../components/feedback/error-state.tsx'
import { I18N_NAMESPACES } from '../../../constants/i18n.constant.ts'
import {
  PERMISSION_CODE,
  ROLE_FIELD_LIMITS,
  ROLE_FORM_ID,
  ROLE_UI_CONFIG,
  RoleFormMode,
} from '../../../constants/rbac.constant.ts'
import { useAuth } from '../../../hooks/auth/use-auth.ts'
import { useSyncAuthOnForbidden } from '../../../hooks/auth/use-sync-auth-on-forbidden.ts'
import { useRoleForm } from '../../../hooks/role/use-role-form.ts'
import { resolveErrorStateCode } from '../../../lib/api-error.ts'
import { canEditRolePermissions } from '../../../lib/rbac.ts'
import {
  permissionListQueryOptions,
  roleDetailQueryOptions,
} from '../../../services/role/role.queries.ts'
import type { PermissionItem, RoleItem } from '../../../types/role.type.ts'
import RolePermissionMatrix from './role-permission-matrix.tsx'
import type { PermissionMatrixDisabledNotice } from './role-permission-matrix.tsx'
import RoleTypeBadge from './role-type-badge.tsx'

const EMPTY_PERMISSIONS: readonly PermissionItem[] = []

export interface RoleFormDrawerProps {
  open: boolean
  mode: RoleFormMode
  roleId: string | null
  onClose: () => void
  onSuccess?: (savedRole: RoleItem) => void
}

function RoleFormDrawer({ open, mode, roleId, onClose, onSuccess }: RoleFormDrawerProps) {
  const { t: translateCommon } = useTranslation()
  const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)
  const { hasPermission } = useAuth()
  const isEditMode = mode === RoleFormMode.EDIT
  const canReadPermissions = hasPermission(PERMISSION_CODE.PERMISSIONS_READ)

  const roleQuery = useQuery(roleDetailQueryOptions(roleId, open && isEditMode))
  const permissionsQuery = useQuery(permissionListQueryOptions(open && canReadPermissions))
  const editingRole = isEditMode ? roleQuery.data : undefined

  useSyncAuthOnForbidden(roleQuery.error, roleQuery.isError)
  useSyncAuthOnForbidden(permissionsQuery.error, permissionsQuery.isError)

  const handleFormSuccess = useCallback(
    (savedRole: RoleItem): void => {
      onSuccess?.(savedRole)
      onClose()
    },
    [onClose, onSuccess],
  )

  const { control, isDirty, isSubmitting, onSubmit, resetForm } = useRoleForm({
    open,
    mode,
    role: editingRole,
    canReadPermissions,
    onSuccess: handleFormSuccess,
    onRoleNotFound: onClose,
  })

  const handleClose = useCallback((): void => {
    if (isSubmitting) {
      return
    }

    resetForm()
    onClose()
  }, [isSubmitting, onClose, resetForm])

  const isPermissionsLocked = Boolean(editingRole && !canEditRolePermissions(editingRole))

  const disabledPermissionsNotice = useMemo<PermissionMatrixDisabledNotice | undefined>(() => {
    if (!isPermissionsLocked) {
      return undefined
    }

    return {
      title: translate('form.adminPermissionsLockedTitle'),
      description: translate('form.adminPermissionsLockedNotice'),
    }
  }, [isPermissionsLocked, translate])

  const isEditDataLoading = isEditMode && roleQuery.isPending
  const isEditDataError = isEditMode && (roleQuery.isError || !editingRole) && !roleQuery.isPending
  const isSubmitDisabled =
    isSubmitting || isEditDataLoading || isEditDataError || (isEditMode && !isDirty)

  return (
    <Drawer
      open={open}
      size={ROLE_UI_CONFIG.FORM_DRAWER_SIZE}
      destroyOnHidden
      closable={!isSubmitting}
      keyboard={!isSubmitting}
      mask={{ blur: true, closable: !isSubmitting }}
      onClose={handleClose}
      title={
        <div className="flex flex-wrap items-center gap-2 pr-4">
          <span className="text-base font-semibold leading-6 text-heading">
            {isEditMode ? translate('form.editTitle') : translate('form.createTitle')}
          </span>
          {editingRole ? <RoleTypeBadge isSystem={editingRole.isSystem} /> : null}
        </div>
      }
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button htmlType="button" disabled={isSubmitting} onClick={handleClose}>
            {translateCommon('actions.cancel')}
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            form={ROLE_FORM_ID}
            icon={isEditMode ? <SaveFilled /> : <PlusCircleFilled />}
            loading={isSubmitting}
            disabled={isSubmitDisabled}
          >
            {isEditMode ? translate('actions.saveChanges') : translate('actions.create')}
          </Button>
        </div>
      }
    >
      {isEditDataLoading ? (
        <Skeleton active paragraph={{ rows: 8 }} />
      ) : isEditDataError ? (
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
        <form id={ROLE_FORM_ID} noValidate onSubmit={onSubmit}>
          <Form component={false} layout="vertical">
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Controller
                name="code"
                control={control}
                render={({ field, fieldState }) => (
                  <Form.Item
                    label={translate('form.codeLabel')}
                    required={!isEditMode}
                    validateStatus={fieldState.error ? 'error' : undefined}
                    help={fieldState.error?.message}
                    extra={
                      isEditMode ? translate('form.codeReadonlyHint') : translate('form.codeHelp')
                    }
                  >
                    <Input
                      {...field}
                      disabled={isEditMode || isSubmitting}
                      maxLength={ROLE_FIELD_LIMITS.CODE_MAX_LENGTH}
                      showCount={!isEditMode}
                      placeholder={translate('form.codePlaceholder')}
                      className="font-mono"
                      autoComplete="off"
                    />
                  </Form.Item>
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <Form.Item
                    label={translate('form.nameLabel')}
                    required
                    validateStatus={fieldState.error ? 'error' : undefined}
                    help={fieldState.error?.message}
                  >
                    <Input
                      {...field}
                      disabled={isSubmitting}
                      maxLength={ROLE_FIELD_LIMITS.NAME_MAX_LENGTH}
                      showCount
                      placeholder={translate('form.namePlaceholder')}
                      autoComplete="off"
                    />
                  </Form.Item>
                )}
              />
            </div>

            <Controller
              name="description"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('form.descriptionLabel')}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                >
                  <Input.TextArea
                    {...field}
                    disabled={isSubmitting}
                    rows={ROLE_UI_CONFIG.DESCRIPTION_TEXTAREA_ROWS}
                    placeholder={translate('form.descriptionPlaceholder')}
                  />
                </Form.Item>
              )}
            />

            <Controller
              name="permissionCodes"
              control={control}
              render={({ field, fieldState }) => (
                <Form.Item
                  label={translate('form.permissionsLabel')}
                  validateStatus={fieldState.error ? 'error' : undefined}
                  help={fieldState.error?.message}
                  className="mb-0"
                >
                  <RolePermissionMatrix
                    value={field.value}
                    onChange={field.onChange}
                    permissions={permissionsQuery.data ?? EMPTY_PERMISSIONS}
                    isLoading={canReadPermissions && permissionsQuery.isPending}
                    isError={canReadPermissions && permissionsQuery.isError}
                    onRetry={() => void permissionsQuery.refetch()}
                    disabled={isSubmitting || isPermissionsLocked}
                    disabledNotice={disabledPermissionsNotice}
                    canReadPermissions={canReadPermissions}
                  />
                </Form.Item>
              )}
            />
          </Form>
        </form>
      )}
    </Drawer>
  )
}

export default RoleFormDrawer
