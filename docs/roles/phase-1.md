# Phase 1 — Nền tảng RBAC FE: Types, Constants, Endpoints, Query Keys & TanStack Query Services

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module Roles](./overview.md)

---

## 1. Mục tiêu

Thiết lập toàn bộ tầng nền tảng dữ liệu và nghiệp vụ thuần (framework-agnostic) cho RBAC và Quản lý Vai trò trên Frontend: hằng số quyền/vai trò, kiểu TypeScript khớp 100% với `nest-base`, hàm tiện ích kiểm tra quyền & gom nhóm permission động, cùng đầy đủ lớp gọi API Axios + TanStack Query v5 (`keys`, `service`, `queries`, `mutations`).

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Tương thích `erasableSyntaxOnly` & không dùng `any` (`AGENTS.md` Rule 2):** Mọi tập hằng số (`PERMISSION_CODE`, `SYSTEM_ROLE`, `ROLE_ERROR_CODES`, `RoleFilterType`) khai báo bằng `export const ... = { ... } as const` kèm union type suy diễn `(typeof ...)[keyof typeof ...]`, không dùng TypeScript `enum`.
- **Single Source of Truth cho Query Keys (`.agents/rules/tanstack-query.md`):** Khai báo resource `ROLES` và `PERMISSIONS` trong `src/constants/query-key.constant.ts`; cấm viết chuỗi cứng trong `role.keys.ts`.
- **Không đóng băng danh sách quyền ở client khi render ma trận:** `PERMISSION_CODE` chỉ dùng để kiểm tra quyền ở UI/Route Guard (`roles.read`, `users.read`, ...). Riêng danh mục quyền hiển thị trong Ma trận Phân quyền **luôn lấy động từ `GET /admin/roles/permissions`** và tự gom nhóm theo tiền tố trước dấu `.` (`<module>.<action>`), để khi BE thêm module mới (ví dụ `products.read`, `orders.update`), FE tự hiển thị nhóm mới mà không phải sửa code cứng.
- **Tự hủy request & không nuốt lỗi:** Mọi hàm `GET` nhận `signal?: AbortSignal` và truyền thẳng xuống `httpClient.get(..., { signal })`; không bọc `try / catch` trong `queryFn` hay service.
- **Đồng bộ `authKeys.me()` khi vai trò thay đổi:** `JwtAccessStrategy` ở BE kiểm tra quyền trực tiếp từ DB ở mỗi request, nên khi `useUpdateRoleMutation` hoặc `useDeleteRoleMutation` thành công cần invalidate cả `authKeys.me()` song song với `roleKeys` để quyền/menu của người dùng hiện tại không bị lệch cache.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Hằng số RBAC & Quy tắc Validate (`src/constants/rbac.constant.ts`)
- [x] **Tạo `src/constants/rbac.constant.ts`**
  - *Công việc:* Khai báo tập trung các hằng số khớp 1-1 với `nest-base` (`src/common/constant/rbac.constant.ts`, `permission-code.enum.ts`, `error-response.constant.ts`):
    - `PERMISSION_CODE`:
      - `USERS_READ: 'users.read'`, `USERS_CREATE: 'users.create'`, `USERS_UPDATE: 'users.update'`, `USERS_DELETE: 'users.delete'`
      - `ROLES_READ: 'roles.read'`, `ROLES_CREATE: 'roles.create'`, `ROLES_UPDATE: 'roles.update'`, `ROLES_DELETE: 'roles.delete'`
      - `PERMISSIONS_READ: 'permissions.read'`
      - kèm union type `PermissionCode`
    - `SYSTEM_ROLE`: `ADMIN: 'admin'`, `USER: 'user'` kèm type `SystemRoleCode`
    - `ROLE_FIELD_LIMITS`: `CODE_MAX_LENGTH: 50`, `NAME_MAX_LENGTH: 100`
    - `ROLE_PATTERNS`: `CODE: /^[a-z][a-z0-9_-]*$/`
    - `ROLE_ERROR_CODES`:
      - `RESOURCE_FORBIDDEN: 'resource_forbidden'`
      - `ROLE_NOT_FOUND: 'role_not_found'`
      - `ROLE_ALREADY_EXISTS: 'role_already_exists'`
      - `SYSTEM_ROLE_PROTECTED: 'system_role_protected'`
      - `PERMISSION_NOT_FOUND: 'permission_not_found'`
    - `RoleFilterType`: `ALL: 'all'`, `SYSTEM: 'system'`, `CUSTOM: 'custom'` kèm type `RoleFilterType`
    - `ROLE_QUERY_STALE_TIME_MS` (ví dụ `60 * 1000` cho danh sách vai trò, `5 * 60 * 1000` cho danh mục permissions vì hiếm thay đổi)
  - *Tác dụng:* Loại bỏ hoàn toàn Magic Strings / Magic Numbers trong toàn bộ module RBAC và các module admin sau này (`users`, ...).

### 3.2. Endpoints & Query Key Constants
- [x] **Cập nhật `src/constants/api.constant.ts`**
  - *Công việc:*
    - Thêm nhánh `ADMIN` vào `API_ENDPOINTS`:
      - `ADMIN.ROLES: '/admin/roles'`
      - `ADMIN.PERMISSIONS: '/admin/roles/permissions'`
    - Thêm helper tường minh `getAdminRoleEndpoint(roleId: string): string` trả về `/admin/roles/${roleId}`.
    - Giữ nguyên `AUTH_PUBLIC_ENDPOINTS` (toàn bộ endpoint admin đều yêu cầu Bearer token).
- [x] **Cập nhật `src/constants/query-key.constant.ts`**
  - *Công việc:* Thêm `ROLES: 'roles'` và `PERMISSIONS: 'permissions'` vào `QUERY_KEY_RESOURCE`.

### 3.3. Định nghĩa TypeScript Types (`src/types/role.type.ts`)
- [x] **Tạo `src/types/role.type.ts`**
  - *Công việc:* Khai báo các interface rõ ràng:
    - `PermissionItem`: `{ id: string; code: string; name: string; description: string | null; createdAt: string; updatedAt: string }`
    - `RoleItem`: `{ id: string; code: string; name: string; description: string | null; isSystem: boolean; permissions: string[]; createdAt: string; updatedAt: string }`
    - `CreateRolePayload`: `{ code: string; name: string; description?: string | null; permissionCodes?: string[] }`
    - `UpdateRolePayload`: `{ name?: string; description?: string | null; permissionCodes?: string[] }` (tuyệt đối không có `code`)
    - `UpdateRoleVariables`: `{ id: string; payload: UpdateRolePayload }`
    - `PermissionModuleGroup`: `{ moduleKey: string; permissions: PermissionItem[] }`

### 3.4. Hàm tiện ích RBAC thuần (`src/lib/rbac.ts`)
- [x] **Tạo `src/lib/rbac.ts`**
  - *Công việc:* Viết các pure helper tái sử dụng cho `useAuth`, `PermissionRoute`, `PermissionGate`, `RoleTable` và `RolePermissionMatrix`:
    - `hasRole(userRoles: readonly string[] | undefined, roleCode: string): boolean`
    - `hasAnyRole(userRoles: readonly string[] | undefined, requiredRoles: readonly string[]): boolean` *(khớp ngữ nghĩa OR của `RbacGuard` BE)*
    - `hasPermission(userPermissions: readonly string[] | undefined, permissionCode: string): boolean`
    - `hasAllPermissions(userPermissions: readonly string[] | undefined, requiredPermissions: readonly string[]): boolean` *(khớp ngữ nghĩa AND của `RbacGuard` BE)*
    - `hasAnyPermission(userPermissions: readonly string[] | undefined, requiredPermissions: readonly string[]): boolean`
    - `isProtectedAdminRole(role: Pick<RoleItem, 'code'>): boolean` (`role.code === SYSTEM_ROLE.ADMIN`)
    - `canDeleteRole(role: Pick<RoleItem, 'isSystem'>): boolean` (`!role.isSystem`)
    - `canEditRolePermissions(role: Pick<RoleItem, 'code'>): boolean` (`role.code !== SYSTEM_ROLE.ADMIN`)
    - `extractPermissionModule(permissionCode: string): string` (tách tiền tố trước dấu `.`, fallback `'other'` nếu không có dấu `.`)
    - `groupPermissionsByModule(permissions: readonly PermissionItem[]): PermissionModuleGroup[]` (gom nhóm ổn định, giữ thứ tự module ưu tiên `users`, `roles`, `permissions` rồi theo alphabet cho module mở rộng sau này)
  - *Tác dụng:* Tập trung toàn bộ business rules RBAC vào 1 nơi duy nhất, tránh duplicate giữa bảng, drawer xem chi tiết và form chỉnh sửa (Rule 5 `AGENTS.md`).

### 3.5. Tầng Service & TanStack Query v5 (`src/services/role/`)
- [x] **Tạo `src/services/role/role.keys.ts`**
  - *Công việc:* Định nghĩa `roleKeys` dùng `QUERY_KEY_RESOURCE` & `QUERY_KEY_SCOPE`:
    - `all: [QUERY_KEY_RESOURCE.ROLES] as const`
    - `lists: () => [...roleKeys.all, QUERY_KEY_SCOPE.LIST] as const`
    - `details: () => [...roleKeys.all, QUERY_KEY_SCOPE.DETAIL] as const`
    - `detail: (id: string) => [...roleKeys.details(), id] as const`
    - `permissions: () => [QUERY_KEY_RESOURCE.PERMISSIONS, QUERY_KEY_SCOPE.LIST] as const`
- [x] **Tạo `src/services/role/role.service.ts`**
  - *Công việc:* Cài đặt đủ 6 hàm gọi `httpClient` với kiểu trả về tường minh (`Promise<...>`):
    - `getPermissions(signal?: AbortSignal): Promise<PermissionItem[]>` → `GET /admin/roles/permissions` (unwrap `response.data.data`)
    - `getRoles(signal?: AbortSignal): Promise<RoleItem[]>` → `GET /admin/roles` (unwrap `response.data.data`)
    - `getRoleById(id: string, signal?: AbortSignal): Promise<RoleItem>` → `GET /admin/roles/:id` (unwrap `response.data.data`)
    - `createRole(payload: CreateRolePayload): Promise<ApiSuccessResponse<RoleItem>>` → `POST /admin/roles` (trả full wrapper để lấy `response.message` hiển thị toast chuẩn i18n từ BE)
    - `updateRole({ id, payload }: UpdateRoleVariables): Promise<ApiSuccessResponse<RoleItem>>` → `PATCH /admin/roles/:id`
    - `deleteRole(id: string): Promise<void>` → `DELETE /admin/roles/:id` (`204 No Content`)
- [x] **Tạo `src/services/role/role.queries.ts`**
  - *Công việc:* Dùng `queryOptions(...)` của TanStack Query v5:
    - `roleListQueryOptions(enabled = true)`
    - `roleDetailQueryOptions(id: string | null, enabled = true)` (`enabled: enabled && Boolean(id)`)
    - `permissionListQueryOptions(enabled = true)` (gắn `staleTime: ROLE_QUERY_STALE_TIME_MS.PERMISSIONS`)
- [x] **Tạo `src/services/role/role.mutations.ts`**
  - *Công việc:* Xây dựng 3 mutation hooks theo chuẩn `.agents/rules/tanstack-query.md`:
    - `useCreateRoleMutation()`: `onSuccess` → `return queryClient.invalidateQueries({ queryKey: roleKeys.lists() })`
    - `useUpdateRoleMutation()`: `onSuccess` → `setQueryData(roleKeys.detail(variables.id), response.data)` + `await Promise.all([invalidateQueries(roleKeys.lists()), invalidateQueries(authKeys.me())])`
    - `useDeleteRoleMutation()`: `onSuccess` → `removeQueries({ queryKey: roleKeys.detail(roleId) })` + `await Promise.all([invalidateQueries(roleKeys.lists()), invalidateQueries(authKeys.me())])`
  - *Lưu ý:* Logic UI (đóng Drawer/Modal, toast thông báo) truyền ở tham số `mutate(variables, { onSuccess, onError })` tại component/hook gọi mutation.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/constants/rbac.constant.ts` | Hằng số `PERMISSION_CODE`, `SYSTEM_ROLE`, giới hạn field, regex, `ROLE_ERROR_CODES`, `RoleFilterType` |
| Sửa | `src/constants/api.constant.ts` | Bổ sung `API_ENDPOINTS.ADMIN.ROLES`, `API_ENDPOINTS.ADMIN.PERMISSIONS`, `getAdminRoleEndpoint` |
| Sửa | `src/constants/query-key.constant.ts` | Bổ sung `ROLES` và `PERMISSIONS` vào `QUERY_KEY_RESOURCE` |
| Mới | `src/types/role.type.ts` | Interfaces cho `RoleItem`, `PermissionItem`, payloads và nhóm quyền |
| Mới | `src/lib/rbac.ts` | Pure helpers kiểm tra quyền/vai trò, kiểm tra bảo vệ system role, gom nhóm quyền theo module |
| Mới | `src/services/role/role.keys.ts` | Query Key Factory cho `roles` và `permissions` |
| Mới | `src/services/role/role.service.ts` | 6 hàm gọi Axios tới `/api/v1/admin/roles/*` |
| Mới | `src/services/role/role.queries.ts` | `queryOptions` cho danh sách vai trò, chi tiết vai trò và danh mục quyền |
| Mới | `src/services/role/role.mutations.ts` | Custom hooks `useCreateRoleMutation`, `useUpdateRoleMutation`, `useDeleteRoleMutation` |

---

## 5. Tiêu chí hoàn thành Phase 1

- [x] Toàn bộ types, constants và payloads khớp chính xác 100% với `RoleController`, `CreateRoleDto`, `UpdateRoleDto`, `RoleResponseDto`, `PermissionResponseDto` của `nest-base`.
- [x] `UpdateRolePayload` loại bỏ hoàn toàn trường `code` ở cấp TypeScript type.
- [x] `groupPermissionsByModule` tự gom nhóm đúng cho cả 9 quyền hiện tại (`users`, `roles`, `permissions`) lẫn bất kỳ mã quyền `<module>.<action>` mới nào BE bổ sung trong tương lai.
- [x] Không có bất kỳ `any`, magic string hay `try / catch` nuốt lỗi nào; `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
