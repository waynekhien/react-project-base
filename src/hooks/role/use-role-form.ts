import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { App } from 'antd'
import type { BaseSyntheticEvent } from 'react'
import { useCallback, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { I18N_NAMESPACES } from '../../constants/i18n.constant.ts'
import { ROLE_ERROR_CODES, RoleFormMode } from '../../constants/rbac.constant.ts'
import { parseApiError } from '../../lib/api-error.ts'
import { applyServerFormErrors } from '../../lib/apply-server-form-errors.ts'
import type { ErrorCodeFieldTarget } from '../../lib/apply-server-form-errors.ts'
import { canEditRolePermissions } from '../../lib/rbac.ts'
import { toNonEmptyText } from '../../lib/string.ts'
import { createCreateRoleSchema, createUpdateRoleSchema } from '../../schemas/role.schema.ts'
import type { RoleFormValues } from '../../schemas/role.schema.ts'
import { authKeys } from '../../services/auth/auth.keys.ts'
import { roleKeys } from '../../services/role/role.keys.ts'
import {
  useCreateRoleMutation,
  useUpdateRoleMutation,
} from '../../services/role/role.mutations.ts'
import type { CreateRolePayload, RoleItem, UpdateRolePayload } from '../../types/role.type.ts'
import { useRevalidateFormOnLocaleChange } from '../common/use-revalidate-form-on-locale-change.ts'

const DEFAULT_ROLE_FORM_VALUES: RoleFormValues = {
  code: '',
  name: '',
  description: '',
  permissionCodes: [],
}

const CREATE_ROLE_FORM_FIELDS: readonly (keyof RoleFormValues)[] = [
  'code',
  'name',
  'description',
  'permissionCodes',
]

const UPDATE_ROLE_FORM_FIELDS: readonly (keyof RoleFormValues)[] = [
  'name',
  'description',
  'permissionCodes',
]

const ROLE_FORM_ERROR_CODE_FIELD_MAP: Partial<
  Record<string, ErrorCodeFieldTarget<RoleFormValues>>
> = {
  [ROLE_ERROR_CODES.ROLE_ALREADY_EXISTS]: 'code',
  [ROLE_ERROR_CODES.PERMISSION_NOT_FOUND]: 'permissionCodes',
}

function normalizePermissionCodes(permissionCodes: readonly string[]): string[] {
  return [
    ...new Set(
      permissionCodes
        .map((code) => code.trim().toLowerCase())
        .filter((code) => code.length > 0),
    ),
  ].sort((firstCode, secondCode) => firstCode.localeCompare(secondCode))
}

function toRoleFormValues(role: RoleItem): RoleFormValues {
  return {
    code: role.code,
    name: role.name,
    description: role.description ?? '',
    permissionCodes: normalizePermissionCodes(role.permissions),
  }
}

function buildCreateRolePayload(
  values: RoleFormValues,
  canReadPermissions: boolean,
): CreateRolePayload {
  const payload: CreateRolePayload = {
    code: values.code.trim().toLowerCase(),
    name: values.name.trim(),
  }

  const normalizedDescription = toNonEmptyText(values.description)
  if (normalizedDescription !== null) {
    payload.description = normalizedDescription
  }

  if (canReadPermissions) {
    payload.permissionCodes = normalizePermissionCodes(values.permissionCodes)
  }

  return payload
}

// Xây payload PATCH nghiêm ngặt: không bao giờ gửi `code`; bỏ `permissionCodes` với role admin hoặc khi thiếu permissions.read
function buildUpdateRolePayload(
  values: RoleFormValues,
  role: RoleItem,
  canReadPermissions: boolean,
): UpdateRolePayload {
  const payload: UpdateRolePayload = {
    name: values.name.trim(),
    description: toNonEmptyText(values.description),
  }

  if (canEditRolePermissions(role) && canReadPermissions) {
    payload.permissionCodes = normalizePermissionCodes(values.permissionCodes)
  }

  return payload
}

export interface UseRoleFormOptions {
  open: boolean
  mode: RoleFormMode
  role?: RoleItem
  canReadPermissions: boolean
  onSuccess: (savedRole: RoleItem) => void
  onRoleNotFound?: () => void
}

export interface UseRoleFormResult {
  control: Control<RoleFormValues>
  isDirty: boolean
  isSubmitting: boolean
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>
  resetForm: () => void
}

// Hook quản lý form tạo mới và chỉnh sửa vai trò (Zod v4 + RHF + ánh xạ lỗi BE)
export function useRoleForm({
  open,
  mode,
  role,
  canReadPermissions,
  onSuccess,
  onRoleNotFound,
}: UseRoleFormOptions): UseRoleFormResult {
  const { t: translateValidation } = useTranslation(I18N_NAMESPACES.VALIDATION)
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const createRoleMutation = useCreateRoleMutation()
  const updateRoleMutation = useUpdateRoleMutation()

  const isEditMode = mode === RoleFormMode.EDIT
  const activeFieldNames = isEditMode ? UPDATE_ROLE_FORM_FIELDS : CREATE_ROLE_FORM_FIELDS

  const roleSchema = useMemo(
    () =>
      isEditMode
        ? createUpdateRoleSchema(translateValidation)
        : createCreateRoleSchema(translateValidation),
    [isEditMode, translateValidation],
  )

  const formValues = useMemo<RoleFormValues | undefined>(() => {
    if (!open) {
      return DEFAULT_ROLE_FORM_VALUES
    }

    if (isEditMode) {
      return role ? toRoleFormValues(role) : DEFAULT_ROLE_FORM_VALUES
    }

    return undefined
  }, [isEditMode, open, role])

  const { control, handleSubmit, reset, formState, setError, trigger } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: DEFAULT_ROLE_FORM_VALUES,
    values: formValues,
  })
  const { isDirty, isSubmitting: isFormSubmitting, errors } = formState
  const isSubmitting =
    isFormSubmitting || createRoleMutation.isPending || updateRoleMutation.isPending

  useRevalidateFormOnLocaleChange(errors, trigger, activeFieldNames)

  const handleMutationError = useCallback(
    (error: unknown): void => {
      const apiError = parseApiError(error)
      const errorMessage = applyServerFormErrors(error, setError, {
        validFields: activeFieldNames,
        errorCodeFieldMap: ROLE_FORM_ERROR_CODE_FIELD_MAP,
      })

      if (apiError?.errorCode === ROLE_ERROR_CODES.PERMISSION_NOT_FOUND) {
        void queryClient.invalidateQueries({ queryKey: roleKeys.permissions() })
      } else if (apiError?.errorCode === ROLE_ERROR_CODES.SYSTEM_ROLE_PROTECTED) {
        void queryClient.invalidateQueries({ queryKey: roleKeys.all })
      } else if (apiError?.errorCode === ROLE_ERROR_CODES.ROLE_NOT_FOUND) {
        void queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
        onRoleNotFound?.()
      } else if (apiError?.errorCode === ROLE_ERROR_CODES.RESOURCE_FORBIDDEN) {
        void queryClient.invalidateQueries({ queryKey: authKeys.me() })
      }

      if (errorMessage !== null) {
        message.error(errorMessage)
      }
    },
    [activeFieldNames, message, onRoleNotFound, queryClient, setError],
  )

  const submitHandler = useCallback(
    (values: RoleFormValues): void => {
      if (isEditMode) {
        if (!role) {
          return
        }

        const payload = buildUpdateRolePayload(values, role, canReadPermissions)
        updateRoleMutation.mutate(
          { id: role.id, payload },
          {
            onSuccess: (response) => {
              reset(toRoleFormValues(response.data))
              const successMessage = toNonEmptyText(response.message)
              if (successMessage !== null) {
                message.success(successMessage)
              }
              onSuccess(response.data)
            },
            onError: handleMutationError,
          },
        )
        return
      }

      const payload = buildCreateRolePayload(values, canReadPermissions)
      createRoleMutation.mutate(payload, {
        onSuccess: (response) => {
          reset(DEFAULT_ROLE_FORM_VALUES)
          const successMessage = toNonEmptyText(response.message)
          if (successMessage !== null) {
            message.success(successMessage)
          }
          onSuccess(response.data)
        },
        onError: handleMutationError,
      })
    },
    [
      canReadPermissions,
      createRoleMutation,
      handleMutationError,
      isEditMode,
      message,
      onSuccess,
      reset,
      role,
      updateRoleMutation,
    ],
  )

  const resetForm = useCallback((): void => {
    reset(isEditMode && role ? toRoleFormValues(role) : DEFAULT_ROLE_FORM_VALUES)
  }, [isEditMode, reset, role])

  const onSubmit = handleSubmit(submitHandler)

  return {
    control,
    isDirty,
    isSubmitting,
    onSubmit,
    resetForm,
  }
}
