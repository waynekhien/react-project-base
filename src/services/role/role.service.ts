import { API_ENDPOINTS, getAdminRoleEndpoint } from '../../constants/api.constant.ts'
import { httpClient } from '../../lib/http-client.ts'
import type { ApiSuccessResponse } from '../../types/api.type.ts'
import type {
  CreateRolePayload,
  PermissionItem,
  RoleItem,
  UpdateRoleVariables,
} from '../../types/role.type.ts'

// Lấy danh sách toàn bộ quyền hệ thống
export async function getPermissions(signal?: AbortSignal): Promise<PermissionItem[]> {
  const response = await httpClient.get<ApiSuccessResponse<PermissionItem[]>>(
    API_ENDPOINTS.ADMIN.PERMISSIONS,
    { signal },
  )
  return response.data.data
}

// Lấy danh sách toàn bộ vai trò
export async function getRoles(signal?: AbortSignal): Promise<RoleItem[]> {
  const response = await httpClient.get<ApiSuccessResponse<RoleItem[]>>(API_ENDPOINTS.ADMIN.ROLES, {
    signal,
  })
  return response.data.data
}

// Lấy chi tiết một vai trò theo ID
export async function getRoleById(id: string, signal?: AbortSignal): Promise<RoleItem> {
  const response = await httpClient.get<ApiSuccessResponse<RoleItem>>(getAdminRoleEndpoint(id), {
    signal,
  })
  return response.data.data
}

// Tạo mới vai trò tùy chỉnh
export async function createRole(
  payload: CreateRolePayload,
): Promise<ApiSuccessResponse<RoleItem>> {
  const response = await httpClient.post<ApiSuccessResponse<RoleItem>>(
    API_ENDPOINTS.ADMIN.ROLES,
    payload,
  )
  return response.data
}

// Cập nhật thông tin và danh sách quyền của vai trò
export async function updateRole({
  id,
  payload,
}: UpdateRoleVariables): Promise<ApiSuccessResponse<RoleItem>> {
  const response = await httpClient.patch<ApiSuccessResponse<RoleItem>>(
    getAdminRoleEndpoint(id),
    payload,
  )
  return response.data
}

// Xóa vai trò tùy chỉnh (BE trả 204 No Content)
export async function deleteRole(id: string): Promise<void> {
  await httpClient.delete(getAdminRoleEndpoint(id))
}
