import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authKeys } from '../auth/auth.keys.ts'
import { roleKeys } from './role.keys.ts'
import { createRole, deleteRole, updateRole } from './role.service.ts'

// Mutation tạo mới vai trò tùy chỉnh
export function useCreateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createRole,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: roleKeys.lists() })
    },
  })
}

// Mutation cập nhật thông tin & danh sách quyền của vai trò (đồng bộ lại cache auth/me)
export function useUpdateRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateRole,
    onSuccess: async (response, variables) => {
      queryClient.setQueryData(roleKeys.detail(variables.id), response.data)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roleKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
      ])
    },
  })
}

// Mutation xóa vai trò tùy chỉnh và dọn cache liên quan (kèm đồng bộ auth/me)
export function useDeleteRoleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteRole,
    onSuccess: async (_data, roleId) => {
      queryClient.removeQueries({ queryKey: roleKeys.detail(roleId) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: roleKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: authKeys.me() }),
      ])
    },
  })
}
