# Phase 4 — Tạo mới, Chỉnh sửa, Ma trận Phân quyền (`RolePermissionMatrix`) & Xóa Vai trò

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module Roles](./overview.md)

---

## 1. Mục tiêu

Hoàn thiện toàn bộ luồng ghi dữ liệu (Create / Update / Delete) cho module Quản lý Vai trò trên `/roles`, bao gồm:
1. Form tạo mới và chỉnh sửa vai trò dùng **React Hook Form + Zod v4 + Ant Design** chuẩn `.agents/rules/react-hook-form-zod.md`.
2. **Ma trận Phân quyền (`RolePermissionMatrix`)** gom nhóm động theo module từ `GET /api/v1/admin/roles/permissions`, hỗ trợ chọn nhóm (`indeterminate`), chọn tất cả, tìm kiếm nhanh quyền, khóa quyền an toàn cho role `admin` và xử lý trường hợp thiếu `permissions.read`.
3. Luồng xóa vai trò tùy chỉnh dùng `ConfirmModal` cảnh báo rõ tác động `ON DELETE CASCADE` lên các người dùng đang mang vai trò đó.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Quy tắc Payload nghiêm ngặt với Backend `nest-base`:**
  - **Tạo mới (`POST /admin/roles`):**
    - `code`: `trim().toLowerCase()`, bắt buộc, tối đa `50` ký tự, khớp `/^[a-z][a-z0-9_-]*$/`.
    - `name`: `trim()`, bắt buộc, tối đa `100` ký tự.
    - `description`: nếu bỏ trống thì không gửi (`undefined`) hoặc gửi `null`; nếu có nội dung thì gửi chuỗi đã `trim()`.
    - `permissionCodes`: mảng mã quyền unique (chỉ gửi nếu người dùng có `permissions.read`; nếu rỗng có thể gửi `[]` hoặc bỏ qua).
  - **Chỉnh sửa (`PATCH /admin/roles/:id`):**
    - **KHÔNG BAO GIỜ gửi trường `code`** (BE dùng `OmitType(CreateRoleDto, ['code'])` kèm `forbidNonWhitelisted: true` — gửi `code` sẽ bị từ chối `422`).
    - **Khi chỉnh sửa vai trò `admin` (`isProtectedAdminRole(role)`):** **KHÔNG BAO GIỜ gửi trường `permissionCodes`** trong JSON body (kể cả giữ nguyên mảng cũ, BE vẫn throw `400 system_role_protected` nếu `permissionCodes !== undefined`). Chỉ gửi `{ name, description }`.
    - **Khi người dùng có `roles.update` nhưng KHÔNG có `permissions.read`:** Không gọi `GET /admin/roles/permissions`, khóa phần chọn quyền với thông báo rõ ràng và **không gửi `permissionCodes`** trong payload `PATCH` để tránh vô tình ghi đè hoặc xóa sạch quyền hiện có của vai trò!
    - **Trường `description` khi xóa trắng ở chế độ Chỉnh sửa:** gửi tường minh `null` (giống chuẩn `updateOwnProfile` trong `use-update-profile-form.ts`).
- **Tích hợp Ant Design + React Hook Form + Zod v4 (`.agents/rules/react-hook-form-zod.md` & `.agents/rules/i18n.md`):**
  - Viết schema factory `createCreateRoleSchema(translate)` & `createUpdateRoleSchema(translate)` tại `src/schemas/role.schema.ts`; cấm `.default(...)` bên trong schema; suy diễn type bằng `z.infer<ReturnType<typeof ...>>`.
  - Memoize schema theo `translateValidation`, gọi `useRevalidateFormOnLocaleChange(errors, trigger, FIELD_NAMES)` để lỗi client tự đổi ngôn ngữ tức thì mà không làm mất lỗi server.
  - Bọc `<form noValidate onSubmit={onSubmit}>` + `<Form component={false} layout="vertical">` + `<Controller>`; cấm dùng `Form.useForm()`.
  - Khi mở chế độ Edit, nạp dữ liệu bằng `values` của `useForm` (hoặc `reset` chuẩn khi mở Drawer), không gọi `setValue` rải rác trong `useEffect`.
- **Ánh xạ lỗi BE chuẩn qua `applyServerFormErrors` (`src/lib/apply-server-form-errors.ts`):**
  - `409 role_already_exists` → gắn trực tiếp vào trường `code` (`errorCodeFieldMap: { [ROLE_ERROR_CODES.ROLE_ALREADY_EXISTS]: 'code' }`) + toast từ BE.
  - `404 permission_not_found` → gắn vào `permissionCodes` + toast từ BE + `invalidateQueries(roleKeys.permissions())`.
  - `422 request_payload_validation_error` → tự map từng field trong `details` + toast từ BE.
  - `400 system_role_protected` / `404 role_not_found` / `403 resource_forbidden` → toast lỗi từ BE + invalidate cache liên quan (và đóng Drawer nếu `404 role_not_found`).

---

## 3. Checklist đầu việc chi tiết

### 3.1. Zod v4 Schema Factory (`src/schemas/role.schema.ts`)
- [x] **Tạo `src/schemas/role.schema.ts`**
  - *Công việc:*
    - Export `createCreateRoleSchema(translate: ValidationTranslator)`:
      - `code`: `z.string().trim().min(1, translate('roleCodeRequired')).max(ROLE_FIELD_LIMITS.CODE_MAX_LENGTH, ...).transform((val) => val.toLowerCase())` hoặc giữ input `string` rồi kiểm tra regex sau khi lowercase/trim (lưu ý tránh `.transform` làm lệch `z.input` / `z.output` bằng cách chuẩn hóa trong `onChange` hoặc `.refine` kết hợp normalize ở `buildPayload` để `z.input === z.output` mượt mà với `zodResolver`!).
      - `name`: `z.string().trim().min(1, translate('roleNameRequired')).max(ROLE_FIELD_LIMITS.NAME_MAX_LENGTH, ...)`.
      - `description`: `z.string()`.
      - `permissionCodes`: `z.array(z.string())`.
    - Export `createUpdateRoleSchema(translate: ValidationTranslator)` (cùng cấu trúc `name`, `description`, `permissionCodes`, không bắt buộc validate `code` vì `code` ở chế độ Edit là read-only).
    - Suy diễn type: `RoleFormValues = z.infer<ReturnType<typeof createCreateRoleSchema>>` (có thể dùng chung 1 `RoleFormValues` với `mode: 'create' | 'edit'` để form gọn và nhất quán).

### 3.2. Custom Hook quản lý Form (`src/hooks/role/use-role-form.ts`)
- [x] **Tạo `src/hooks/role/use-role-form.ts`**
  - *Công việc:*
    - Tham số rõ ràng: `{ mode: RoleFormMode; role?: RoleItem; canReadPermissions: boolean; onSuccess: (savedRole: RoleItem) => void; onRoleNotFound?: () => void }`.
    - Chọn schema theo `mode` (`create` vs `edit`), memoize theo `translateValidation`.
    - Khai báo `DEFAULT_ROLE_FORM_VALUES` đầy đủ mọi trường (`code: ''`, `name: ''`, `description: ''`, `permissionCodes: []`).
    - Dùng `useCreateRoleMutation()` và `useUpdateRoleMutation()`.
    - Cài đặt helper thuần `buildCreateRolePayload(values, canReadPermissions)` và `buildUpdateRolePayload(values, role, canReadPermissions)`:
      - Với `create`: `code: values.code.trim().toLowerCase()`, `name: values.name.trim()`, `description` bỏ qua nếu rỗng, `permissionCodes` unique & sort nếu `canReadPermissions`.
      - Với `edit`: **không bao gồm `code`**; `name: values.name.trim()`; `description: trimmed || null`; **chỉ truyền `permissionCodes` khi `canEditRolePermissions(role) && canReadPermissions`**.
    - Xử lý `onSuccess` (toast từ `toNonEmptyText(response.message)`, reset form, gọi callback `onSuccess(response.data)`) và `onError` (`applyServerFormErrors` + xử lý `role_not_found`, `permission_not_found`, `system_role_protected`, `resource_forbidden`).
    - Gọi `useRevalidateFormOnLocaleChange`.

### 3.3. Component Ma trận Phân quyền (`RolePermissionMatrix` & `RolePermissionGroupCard`)
- [x] **Tạo `src/pages/roles/components/role-permission-group-card.tsx`** (`rfce`, 1 component/file)
  - *Công việc:*
    - Hiển thị 1 nhóm quyền (ví dụ: `Users`, `Roles`, `Permissions`, hoặc tên module viết hoa chữ cái đầu nếu là module mở rộng).
    - Header nhóm: Checkbox chọn/bỏ chọn cả nhóm hỗ trợ trạng thái **`indeterminate`** (khi chọn 1 phần) + nhãn tên nhóm + badge đếm `selectedCount / totalCount` (`tabular-nums`).
    - Body nhóm: danh sách checkbox từng quyền hiển thị tên quyền (`permission.name`), mã quyền (`font-mono text-xs text-foreground-muted`) và mô tả ngắn (`permission.description`).
    - Hỗ trợ `disabled` đồng bộ khi vai trò bị khóa sửa quyền (`admin`) hoặc đang submit.
- [x] **Tạo `src/pages/roles/components/role-permission-matrix.tsx`** (`rfce`, 1 component/file)
  - *Công việc:*
    - Props controlled tích hợp `<Controller name="permissionCodes">`: `value: readonly string[]`, `onChange: (nextCodes: string[]) => void`, `permissions: readonly PermissionItem[]`, `isLoading: boolean`, `isError: boolean`, `onRetry?: () => void`, `disabled?: boolean`, `disabledReason?: string`, `canReadPermissions: boolean`.
    - Nếu `!canReadPermissions`: hiển thị `<Alert type="warning" showIcon ... />` giải thích tài khoản hiện tại thiếu quyền `permissions.read` nên không thể xem/thay đổi danh sách quyền (vẫn sửa được tên & mô tả nếu đang Edit).
    - Nếu `disabledReason` (ví dụ chỉnh sửa vai trò `admin`): hiển thị `<Alert type="info" showIcon ... />` giải thích vai trò `admin` hệ thống được bảo vệ và luôn giữ toàn bộ quyền.
    - Thanh công cụ ma trận: ô tìm kiếm nhanh quyền (lọc client-side bằng `filterBySearchQuery` theo `code`, `name`, `description`), tổng số quyền đang chọn (`selected / total`), nút **Chọn tất cả** / **Bỏ chọn tất cả** (ẩn hoặc disable khi `disabled`).
    - Render danh sách `<RolePermissionGroupCard>` từ `groupPermissionsByModule(filteredPermissions)` dùng implicit return trong `.map()` với `key={group.moduleKey}`.

### 3.4. Drawer Tạo mới / Chỉnh sửa Vai trò (`src/pages/roles/components/role-form-drawer.tsx`)
- [x] **Tạo `src/pages/roles/components/role-form-drawer.tsx`** (`rfce`)
  - *Công việc:*
    - Props rõ ràng: `open`, `mode` (`RoleFormMode.CREATE | RoleFormMode.EDIT`), `roleId: string | null`, `onClose`, `onSuccess?: (savedRole: RoleItem) => void`.
    - Khi `mode === EDIT`: nạp dữ liệu mới nhất qua `useQuery(roleDetailQueryOptions(roleId, open && mode === EDIT))` (đảm bảo không sửa dữ liệu cũ bị stale).
    - Tải danh mục quyền qua `useQuery(permissionListQueryOptions(open && canReadPermissions))`.
    - Bố cục Drawer (`width` responsive `min(680px, 100vw)`, `destroyOnHidden`, khóa `closable` / `maskClosable` / `keyboard` khi `isSubmitting`):
      - Field **Mã vai trò (`code`)**:
        - Ở `CREATE`: cho phép nhập, có text gợi ý định dạng (`editor`, `content_manager` — chữ thường, số, `_`, `-`), tự gợi ý chuẩn hóa chữ thường.
        - Ở `EDIT`: hiển thị `disabled` / read-only kèm tooltip giải thích không thể đổi mã vai trò sau khi tạo.
      - Field **Tên vai trò (`name`)**: `Input` max `100` ký tự (`showCount`).
      - Field **Mô tả (`description`)**: `Input.TextArea` (`rows={3}`), tùy chọn.
      - Khối **Phân quyền (`permissionCodes`)**: `<Controller>` gắn `<RolePermissionMatrix />`.
    - Footer Drawer cố định: nút **Hủy** (`disabled={isSubmitting}`) và nút **Tạo vai trò** / **Lưu thay đổi** (`type="primary"`, `htmlType="submit"`, `form={ROLE_FORM_ID}`, `loading={isSubmitting}`, `disabled={isSubmitting || (isEdit && !isDirty)}`).

### 3.5. Luồng Xóa Vai trò & Nối hoàn chỉnh vào `src/pages/roles/roles.tsx`
- [x] **Cập nhật `src/pages/roles/roles.tsx`**
  - *Công việc:*
    - Quản lý state cho `RoleFormDrawer` (`formState: { open: boolean; mode: RoleFormMode; roleId: string | null }`) và `ConfirmModal` xóa (`roleToDelete: RoleItem | null`).
    - Kết nối nút **Tạo vai trò** trên `PageContainer`, nút **Chỉnh sửa** / **Xóa** trên `RoleTable` và trong `RoleDetailDrawer`.
    - Cấu hình `<ConfirmModal>` xóa vai trò:
      - `variant={ConfirmModalVariant.DANGER}`
      - `title`: xác nhận xóa vai trò (nội suy tên & mã vai trò)
      - `subtitle`: cảnh báo rõ *"Hành động này không thể hoàn tác. Vai trò sẽ tự động bị gỡ khỏi tất cả người dùng đang được gán vai trò này."*
      - `confirmLoading={isDeletingRole}`
      - Gọi `deleteRoleMutation.mutate(roleToDelete.id, { onSuccess, onError })`:
        - `onSuccess`: đóng `ConfirmModal` (và đóng `RoleDetailDrawer` nếu đang xem đúng vai trò vừa xóa), hiển thị toast thành công từ i18n `roles.delete.success` (vì `DELETE` trả `204` không có `message` JSON).
        - `onError`: lấy thông điệp qua `getApiErrorMessage(error)` → `message.error(...)`; nếu `404 role_not_found` thì đóng modal và `invalidateQueries(roleKeys.lists())`; nếu `403 resource_forbidden` thì `invalidateQueries(authKeys.me())`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/constants/rbac.constant.ts` | Bổ sung `RoleFormMode`, `ROLE_FORM_ID`, cấu hình Drawer form & TextArea |
| Sửa | `src/locales/{en,vi}/roles.json` & `validation.json` | Bổ sung keys i18n cho form, ma trận quyền, modal xóa và 5 keys validate role |
| Mới | `src/schemas/role.schema.ts` | Zod v4 schema factories (`createCreateRoleSchema`, `createUpdateRoleSchema`) & `RoleFormValues` |
| Mới | `src/hooks/role/use-role-form.ts` | Hook quản lý form tạo/sửa vai trò, build payload an toàn cho `admin`/`PATCH`, map lỗi server |
| Mới | `src/pages/roles/components/role-permission-group-card.tsx` | Card 1 nhóm quyền có checkbox `indeterminate` (`rfce`) |
| Mới | `src/pages/roles/components/role-permission-matrix.tsx` | Ma trận chọn quyền gom nhóm động, tìm kiếm nhanh & khóa an toàn (`rfce`) |
| Mới | `src/pages/roles/components/role-form-drawer.tsx` | Drawer form Tạo mới / Chỉnh sửa vai trò (`rfce`) |
| Sửa | `src/pages/roles/roles.tsx` | Kết nối `RoleFormDrawer` và `ConfirmModal` xóa vai trò với bảng & Drawer chi tiết |

---

## 5. Tiêu chí hoàn thành Phase 4

- [x] Tạo mới vai trò tùy chỉnh (có quyền và không có quyền) hoạt động trơn tru; gửi trùng `code` hiển thị lỗi ngay dưới ô `code` (`409 role_already_exists`); nhập sai regex hoặc để trống bị chặn validate ngay tại client.
- [x] Chỉnh sửa vai trò tùy chỉnh cập nhật đúng `name`, `description` (kể cả xóa trắng gửi `null`), và `permissionCodes` (kể cả gỡ hết gửi `[]`), tuyệt đối không gửi `code` trong request `PATCH`.
- [x] Chỉnh sửa vai trò hệ thống **`admin`**: ma trận quyền bị khóa kèm giải thích; bấm Lưu chỉ gửi `{ name, description }` (không có key `permissionCodes`) và lưu thành công `200 OK`.
- [x] Chỉnh sửa vai trò hệ thống **`user`**: sửa được cả `name`, `description` lẫn `permissionCodes`.
- [x] Tài khoản có `roles.update` nhưng không có `permissions.read`: không bắn request lỗi `403` tới `/admin/roles/permissions`, vẫn chỉnh sửa tên/mô tả vai trò an toàn mà không làm mất quyền hiện tại của vai trò.
- [x] Xóa vai trò tùy chỉnh hiển thị `ConfirmModal` cảnh báo tác động lên người dùng đang mang vai trò, xóa thành công (`204`) và cập nhật lại bảng ngay lập tức.
- [x] Đổi ngôn ngữ trong lúc form đang hiển thị lỗi client làm đổi ngôn ngữ thông báo lỗi tức thì mà không làm mất lỗi server.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
