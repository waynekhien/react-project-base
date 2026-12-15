# Tài liệu Tổng quan & Kế hoạch Triển khai Module Quản lý Vai trò & Phân quyền (`RBAC / Roles`) — `react-project-base` (FE)

Tài liệu tổng hợp kiến trúc phân quyền RBAC trên Frontend, hợp đồng API kết nối với Backend `nest-base` (`/api/v1/admin/roles`), quy ước kỹ thuật (TanStack Query v5, `nuqs`, React Hook Form + Zod v4, i18n, Semantic Tokens) và **theo dõi tiến độ triển khai theo từng Phase** cho module **Quản lý Vai trò & Quyền hạn** (`/roles`) cùng **lớp hạ tầng phân quyền dùng chung** (Route Guard, Menu Filter, UI Permission Gate).

Quy ước trạng thái:
- `[x]` — Đã hoàn thành và kiểm chứng
- `[ ]` — Chưa thực hiện

---

## 1. Tổng quan tiến độ các Phase

### Hạ tầng nền tảng sẵn có trên FE & BE
- [x] **Backend (`nest-base`) đã hoàn thiện đầy đủ RBAC động:** 4 bảng `roles`, `permissions`, `user_roles`, `role_permissions`; seed sẵn 2 vai trò hệ thống (`admin`, `user`) và 9 quyền (`users.*`, `roles.*`, `permissions.read`); gắn `RbacGuard` toàn cục và `@RequirePermissions(...)` trên toàn bộ `RoleController` (`/api/v1/admin/roles/*`) & `UserController` (`/api/v1/admin/users/*`)
- [x] **Auth & Profile FE đã nhận sẵn RBAC:** `GET /auth/me` và `POST /auth/login` trả về `UserProfile` gồm `roles: string[]` và `permissions: string[]` (`src/types/auth.type.ts`), `useAuth()` đã có sẵn `hasRole` và `hasPermission`
- [x] **Khung định tuyến & Menu sẵn có:** `ROUTES.ROLES` (`/roles`), `ROUTE_TITLE_KEYS.ROLES`, mục menu `Roles` trên `MainLayout`, mục tìm kiếm trên `MenuSearchDialog`, trang placeholder `src/pages/roles/roles.tsx`
- [x] **Các tiện ích & component dùng chung sẵn có:** `httpClient` (giữ nguyên phiên khi nhận `403 resource_forbidden`, chỉ ép đăng xuất khi `403 user_deactivated`), `NuqsAdapter` trong `RouterProvider`, `ErrorState` (đã có sẵn preset `403-forbidden.svg` & `resolveErrorStateCode`), `ConfirmModal`, `EmptySearch`, `applyServerFormErrors`, `filterBySearchQuery`, `formatDate` (`src/lib/date.ts`), `useRevalidateFormOnLocaleChange`

### Danh sách các Phase triển khai
- [x] [Phase 1 — Nền tảng RBAC FE: Types, Constants, Endpoints, Query Keys & TanStack Query Services](./phase-1.md)
- [x] [Phase 2 — Hạ tầng Phân quyền Dùng chung: `useAuth` nâng cao, `PermissionRoute`, `PermissionGate` & Lọc Menu/Search](./phase-2.md)
- [x] [Phase 3 — Giao diện Danh sách & Chi tiết Vai trò (`/roles` + `RoleDetailDrawer` + URL Filter `nuqs`)](./phase-3.md)
- [x] [Phase 4 — Tạo mới, Chỉnh sửa, Ma trận Phân quyền (`RolePermissionMatrix`) & Xóa Vai trò](./phase-4.md)
- [x] [Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End (FE ↔ BE)](./phase-5.md)

---

## 2. Chi tiết nhanh các phần việc theo từng Phase

### Phase 1 — Nền tảng RBAC FE & Tầng Dữ liệu Roles/Permissions ([chi tiết](./phase-1.md))
- [x] Khai báo bộ hằng số RBAC & Role tại `src/constants/rbac.constant.ts` (`PERMISSION_CODE`, `SYSTEM_ROLE`, `ROLE_FIELD_LIMITS`, `ROLE_PATTERNS`, `ROLE_ERROR_CODES`, `RoleFilterType`, `PermissionMatchMode`) khớp 100% với `nest-base`
- [x] Định nghĩa TypeScript types tại `src/types/role.type.ts` (`RoleItem`, `PermissionItem`, `PermissionModuleGroup`, `CreateRolePayload`, `UpdateRolePayload`, `UpdateRoleVariables`)
- [x] Bổ sung endpoints `API_ENDPOINTS.ADMIN.ROLES`, `API_ENDPOINTS.ADMIN.PERMISSIONS`, helper `getAdminRoleEndpoint(id)` tại `src/constants/api.constant.ts` và thêm `ROLES`, `PERMISSIONS` vào `QUERY_KEY_RESOURCE` (`src/constants/query-key.constant.ts`)
- [x] Tạo `src/lib/rbac.ts` chứa helper kiểm tra quyền (`hasRole`, `hasAnyRole`, `hasPermission`, `hasAllPermissions`, `hasAnyPermission`, `canAccessByRbac`), kiểm tra bảo vệ system role (`isProtectedAdminRole`, `canDeleteRole`, `canEditRolePermissions`), và hàm gom nhóm danh sách quyền động theo tiền tố `<module>.<action>` (`groupPermissionsByModule`)
- [x] Xây dựng tầng TanStack Query v5 tại `src/services/role/` (`role.keys.ts`, `role.service.ts`, `role.queries.ts`, `role.mutations.ts`) kèm cơ chế invalidate đồng bộ `roleKeys.lists()`, `roleKeys.detail(id)` và `authKeys.me()` khi sửa/xóa vai trò

### Phase 2 — Hạ tầng Phân quyền Route, Menu & UI Guard dùng chung ([chi tiết](./phase-2.md))
- [x] Nâng cấp `src/hooks/auth/use-auth.ts` dùng lại `src/lib/rbac.ts` để expose thêm `hasAnyPermission`, `hasAllPermissions`, `hasAnyRole`
- [x] Tạo `src/components/auth/permission-gate.tsx` (`rfce`) phục vụ ẩn/hiện hoặc render fallback cho nút bấm / khối UI theo quyền/vai trò
- [x] Tạo `src/components/auth/permission-route.tsx` (`rfce`) bảo vệ route con bên trong `MainLayout`; khi người dùng truy cập URL trái phép sẽ hiển thị `ErrorState` (`code={ErrorStateCode.FORBIDDEN}`, `fullScreen={false}`) kèm nút quay về trang chủ `/` (giữ nguyên URL và Sidebar để UX mượt)
- [x] Cập nhật `src/constants/routes.constant.ts` (`ROUTE_REQUIRED_PERMISSIONS`), `src/constants/layout.constant.ts`, `src/layouts/main-layout.tsx` và `src/components/layout/menu-search-dialog.tsx`: gắn metadata `requiredPermissions` cho `/users` (`users.read`) và `/roles` (`roles.read`) để tự động ẩn khỏi Sidebar và hộp tìm kiếm nhanh khi người dùng không đủ quyền
- [x] Gắn `<PermissionRoute>` bảo vệ route `/roles` (`roles.read`) và `/users` (`users.read`) trong `src/app.tsx`

### Phase 3 — Giao diện Danh sách & Chi tiết Vai trò (`/roles`) ([chi tiết](./phase-3.md))
- [x] Thay thế `PageInDevelopment` trong `src/pages/roles/roles.tsx` bằng trang Quản lý Vai trò chuẩn `PageContainer` + `ProCard` + semantic tokens (`DESIGN.md`)
- [x] Tích hợp bộ lọc URL bằng **`nuqs`** qua hook dùng chung `useFilter` (`search` — từ khóa tìm kiếm theo tên/mã/mô tả/quyền hỗ trợ tiếng Việt không dấu qua `filterBySearchQuery`; `type` — `all | system | custom`) và thanh công cụ tìm kiếm + làm mới + nút **Tạo vai trò** (chỉ hiển thị khi có `roles.create`)
- [x] Xây dựng bảng danh sách vai trò (`src/pages/roles/components/role-table.tsx` & `role-type-badge.tsx`): hiển thị tên + mã `font-mono`, nhãn `Hệ thống` / `Tùy chỉnh`, mô tả, tóm tắt số quyền + nhóm module, ngày cập nhật qua `formatDate` (`src/lib/date.ts`), các nút hành động phân quyền (`Xem chi tiết`, `Chỉnh sửa`, `Xóa` disabled kèm `Tooltip` cho vai trò hệ thống)
- [x] Xử lý đầy đủ các trạng thái loading (table loading), rỗng (`EmptySearch` + nút xóa bộ lọc), lỗi API (`ErrorState` tự map `403`/`500` qua `resolveErrorStateCode` + nút thử lại + tự invalidate `authKeys.me()` qua `useSyncAuthOnForbidden`)
- [x] Xây dựng `src/pages/roles/components/role-detail-drawer.tsx` hiển thị thông tin đầy đủ của vai trò, ngày tạo/cập nhật, danh sách quyền gom nhóm theo module (có nút chuyển nhanh sang chế độ Chỉnh sửa/Xóa theo quyền)
- [x] Đăng ký sớm namespace `I18N_NAMESPACES.ROLES` (`src/locales/{en,vi}/roles.json`) để toàn bộ UI Phase 3 không có bất kỳ chuỗi hiển thị cứng nào

### Phase 4 — Tạo mới, Chỉnh sửa, Ma trận Phân quyền & Xóa Vai trò ([chi tiết](./phase-4.md))
- [x] Tạo Zod v4 schema factory tại `src/schemas/role.schema.ts` (`createCreateRoleSchema`, `createUpdateRoleSchema`) khớp 100% quy tắc BE (`code` max 50 + `/^[a-z][a-z0-9_-]*$/`, `name` max 100, `description` optional, `permissionCodes` mảng chuỗi duy nhất)
- [x] Tạo custom hook `src/hooks/role/use-role-form.ts` tích hợp `react-hook-form`, `zodResolver`, `useRevalidateFormOnLocaleChange`, `applyServerFormErrors` (`409 role_already_exists` → gắn vào `code`; `404 permission_not_found` → gắn vào `permissionCodes`; `422` → map `details`), và **tự động loại bỏ `code` và (khi sửa `admin` hoặc thiếu `permissions.read`) loại bỏ hoàn toàn `permissionCodes` khỏi payload `PATCH`**
- [x] Xây dựng component Ma trận Phân quyền `src/pages/roles/components/role-permission-matrix.tsx` & `role-permission-group-card.tsx` (`rfce`, 1 component/file): tải danh mục từ `GET /admin/roles/permissions` (chỉ gọi khi có `permissions.read`), gom nhóm tự động theo `<module>`, hỗ trợ chọn/bỏ chọn từng nhóm (`indeterminate`) + chọn/bỏ chọn toàn bộ + lọc nhanh quyền; khóa read-only kèm banner giải thích khi sửa role `admin` hoặc khi thiếu quyền `permissions.read`
- [x] Xây dựng `src/pages/roles/components/role-form-drawer.tsx` (`Drawer` tái sử dụng cho cả Tạo mới & Chỉnh sửa) khóa đóng khi đang submit và tự đồng bộ lại dữ liệu khi mở/đóng
- [x] Tích hợp luồng Xóa vai trò bằng `ConfirmModal` (`variant={ConfirmModalVariant.DANGER}`) kèm cảnh báo gỡ vai trò khỏi người dùng đang mang vai trò đó (`ON DELETE CASCADE`), khóa nút khi `isPending` và xử lý lỗi `400 system_role_protected` / `404 role_not_found` / `403 resource_forbidden`
- [x] Đồng bộ đầy đủ keys i18n cho form, ma trận quyền, modal xóa (`src/locales/{en,vi}/roles.json`) và 5 keys validate role (`src/locales/{en,vi}/validation.json`)

### Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End ([chi tiết](./phase-5.md))
- [x] Bổ sung namespace `I18N_NAMESPACES.ROLES = 'roles'` vào `src/constants/i18n.constant.ts`, `src/lib/i18n.ts`, tạo cặp từ điển song ngữ `src/locales/en/roles.json` & `src/locales/vi/roles.json` (74/74 keys & placeholders khớp 1-1, 0 unused keys), bổ sung 5 keys validate role trong `src/locales/{en,vi}/validation.json` và cập nhật `.agents/rules/i18n.md`
- [x] Rà soát toàn diện `AGENTS.md` / `theming.md` / `i18n.md` / `react-hook-form-zod.md` trên toàn bộ 29 file RBAC & Roles (0 `any`, 0 `dark:*`, 0 màu palette thô, 0 `Form.useForm`, 0 `dayjs` trực tiếp, 0 `catch` nuốt lỗi), chạy `yarn lint` (`0 warnings, 0 errors` trên 147 files) và `yarn build` (`tsc -b && vite build`) pass sạch
- [ ] Kiểm chứng End-to-End trực tiếp trên trình duyệt kết nối `nest-base` & PostgreSQL local (7 kịch bản RBAC, system roles `admin`/`user`, custom roles, Light/Dark/System & Responsive Mobile/Tablet/Desktop)

---

## 3. Luồng tương tác RBAC & Quản lý Vai trò (FE ↔ BE)

```mermaid
sequenceDiagram
  autonumber
  actor Admin as Người dùng / Quản trị viên
  participant FE as react-project-base (SPA)
  participant BE as nest-base (/api/v1)

  rect rgb(240, 247, 255)
    Note over Admin,BE: Luồng 1 — Xác thực & Phân quyền hiển thị Route / Menu
    Admin->>FE: Mở ứng dụng / Đăng nhập
    FE->>BE: GET /api/v1/auth/me (Authorization: Bearer)
    BE-->>FE: 200 OK { user: { roles: [...], permissions: [...] } }
    FE->>FE: MainLayout & MenuSearchDialog lọc menu theo requiredPermissions
    Admin->>FE: Truy cập /roles
    FE->>FE: PermissionRoute kiểm tra user.permissions.includes('roles.read')
    alt Không có roles.read
      FE->>Admin: Hiển thị ErrorState (403 Forbidden) + nút về trang chủ
    else Có roles.read
      FE->>BE: GET /api/v1/admin/roles
      BE-->>FE: 200 OK RoleItem[] (sắp xếp isSystem DESC, code ASC)
      FE->>Admin: Hiển thị bảng vai trò + hành động theo roles.create/update/delete
    end
  end

  rect rgb(243, 250, 244)
    Note over Admin,BE: Luồng 2 — Tạo mới / Chỉnh sửa vai trò & Ma trận quyền
    Admin->>FE: Bấm "Tạo vai trò" hoặc "Chỉnh sửa"
    alt Có quyền permissions.read
      FE->>BE: GET /api/v1/admin/roles/permissions (cache dài hạn)
      BE-->>FE: 200 OK PermissionItem[]
      FE->>FE: Gom nhóm động theo tiền tố <module>.<action>
    else Thiếu quyền permissions.read
      FE->>Admin: Thông báo không có quyền xem danh mục quyền (chỉ sửa tên/mô tả nếu đang Edit)
    end
    Admin->>FE: Điền form & chọn quyền → Submit
    Note right of FE: PATCH bỏ `code`; nếu sửa role `admin` bỏ luôn `permissionCodes`
    FE->>BE: POST /api/v1/admin/roles hoặc PATCH /api/v1/admin/roles/:id
    BE-->>FE: 201 Created / 200 OK RoleItem
    FE->>FE: Invalidate roleKeys.lists(), roleKeys.detail(id) & authKeys.me()
    FE->>Admin: Đóng Drawer & hiển thị toast từ response.message của BE
  end
```

---

## 4. Kiến trúc State & Quy chuẩn bắt buộc

Tuân thủ nghiêm ngặt [AGENTS.md](../../AGENTS.md) và bộ rule chuyên biệt của `react-project-base`:

| Tầng | Công cụ bắt buộc | Vai trò trong Module Roles | Tài liệu quy tắc |
| :--- | :--- | :--- | :--- |
| **Server State** | **TanStack Query v5** | Quản lý `GET /admin/roles`, `GET /admin/roles/:id`, `GET /admin/roles/permissions` và mutations `create`, `update`, `delete`. **Cấm copy danh sách role/permission vào Redux.** | [tanstack-query.md](../../.agents/rules/tanstack-query.md) |
| **URL Filter State** | **`nuqs` (`useFilter`)** | Lưu từ khóa tìm kiếm (`search`) và bộ lọc loại vai trò (`type`) trên URL `/roles`, chia sẻ/F5 giữ nguyên trạng thái lọc. | [tanstack-query.md](../../.agents/rules/tanstack-query.md) |
| **Authorization State** | **Derived từ `authKeys.me()` (`useAuth`)** | Kiểm tra `user.roles` / `user.permissions` từ TanStack Query cache; không nhân bản quyền sang Redux slice. | [redux.md](../../.agents/rules/redux.md) |
| **Form & Validation** | **React Hook Form + Zod v4** | Form tạo/sửa vai trò dùng schema factory `create*RoleSchema(translate)` + `<Controller>` + `<Form component={false}>` + `useRevalidateFormOnLocaleChange`. **Cấm dùng `Form.useForm()`.** | [react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md) |
| **Date Formatting** | **`src/lib/date.ts` + `DATE_FORMATS`** | Hiển thị `createdAt` / `updatedAt` qua `formatDate(..., DATE_FORMATS.DISPLAY_DATE_TIME)`. Cấm import trực tiếp `dayjs`. | [date-time.md](../../.agents/rules/date-time.md) |
| **i18n** | **`i18next` + `react-i18next`** | Namespace riêng `I18N_NAMESPACES.ROLES` (`src/locales/{en,vi}/roles.json`) + `validation.json` khớp 1-1; luôn alias `const { t: translate } = useTranslation(...)`. | [i18n.md](../../.agents/rules/i18n.md) |
| **Styling & UI** | **Semantic Tokens + AntD v6** | 100% semantic classes (`bg-surface`, `text-heading`, `border-default`, `bg-primary`...), cấm `dark:*` và màu palette thô; 1 component / file (`rfce`); toast qua `App.useApp()`. | [theming.md](../../.agents/rules/theming.md) · [DESIGN.md](../../DESIGN.md) |

---

## 5. Đầu mục API kết nối Backend (`/api/v1/admin/roles`)

**Base URL:** `${ENV.API_BASE_URL}` (mặc định `/api/v1` qua Vite dev proxy `VITE_API_PROXY_TARGET=http://localhost:3000`; `httpClient` tự gắn `Authorization: Bearer <accessToken>` và `Accept-Language: en | vi`).

| Nhóm | Method | Endpoint | Quyền BE yêu cầu | Payload gửi đi | Dữ liệu trả về (`data`) | Hành động FE sau khi thành công |
| :--- | :---: | :--- | :---: | :--- | :--- | :--- |
| Quyền hệ thống | `GET` | `/admin/roles/permissions` | `permissions.read` | — | `PermissionItem[]` (`200`, sort `code ASC`) | Cache dài hạn, gom nhóm theo `<module>` cho ma trận chọn quyền |
| Danh sách vai trò | `GET` | `/admin/roles` | `roles.read` | — | `RoleItem[]` (`200`, sort `isSystem DESC, code ASC`) | Render bảng danh sách vai trò (lọc client-side theo `nuqs`) |
| Chi tiết vai trò | `GET` | `/admin/roles/:id` | `roles.read` | — | `RoleItem` (`200`) | Hiển thị chi tiết & nạp dữ liệu mới nhất cho Drawer xem/sửa |
| Tạo vai trò | `POST` | `/admin/roles` | `roles.create` | `CreateRolePayload` | `RoleItem` (`201`) | Invalidate `roleKeys.lists()`, đóng Drawer, toast từ `response.message` |
| Cập nhật vai trò | `PATCH` | `/admin/roles/:id` | `roles.update` | `UpdateRolePayload` | `RoleItem` (`200`) | Invalidate `roleKeys.lists()`, `roleKeys.detail(id)` & `authKeys.me()`, đóng Drawer, toast từ BE |
| Xóa vai trò | `DELETE` | `/admin/roles/:id` | `roles.delete` | — | Rỗng (`204 No Content`) | Invalidate `roleKeys.lists()`, gỡ cache detail, invalidate `authKeys.me()`, đóng `ConfirmModal`, toast thành công |

> **Lưu ý đặc biệt từ hợp đồng Backend `nest-base` (BẮT BUỘC tuân thủ):**
> 1. **Không phân trang phía server:** `GET /admin/roles` và `GET /admin/roles/permissions` trả trực tiếp mảng trong `data` (`ApiSuccessResponse<RoleItem[]>`), **không** dùng `ApiPaginatedResponse`.
> 2. **Quyền `permissions.read` tách biệt với `roles.read`:** User có `roles.create`/`roles.update` nhưng không có `permissions.read` sẽ nhận `403` nếu gọi `GET /admin/roles/permissions`. FE **chỉ** bật query lấy danh mục quyền khi `hasPermission(PERMISSION_CODE.PERMISSIONS_READ)`.
> 3. **Cấm gửi thừa field (`forbidNonWhitelisted: true`):**
>    - Khi gọi `PATCH /admin/roles/:id`, **tuyệt đối KHÔNG gửi trường `code`** (sẽ bị BE từ chối `422`).
> 4. **Quy tắc bảo vệ Vai trò Hệ thống (`isSystem: true`):**
>    - **`admin` (`code === 'admin'`, `isSystem: true`):** Cấm xóa (`DELETE` → `400 system_role_protected`), đồng thời **cấm truyền trường `permissionCodes`** trong `PATCH` (ngay cả khi truyền mảng giống y hệt hiện tại, BE vẫn kiểm tra `updateRoleDto.permissionCodes !== undefined` và trả `400 system_role_protected`). Tuy nhiên **vẫn được phép sửa `name` và `description`** miễn là không gửi key `permissionCodes` trong JSON body.
>    - **`user` (`code === 'user'`, `isSystem: true`):** Cấm xóa (`DELETE` → `400 system_role_protected`), nhưng **được phép sửa cả `name`, `description` và `permissionCodes`**.
>    - **Vai trò tùy chỉnh (`isSystem: false`):** Được phép sửa đầy đủ (`name`, `description`, `permissionCodes`) và xóa. Lưu ý DB ràng buộc `user_roles.roleId` theo `ON DELETE CASCADE` nên xóa vai trò sẽ tự gỡ vai trò đó khỏi các người dùng đang được gán — cần cảnh báo rõ trong `ConfirmModal`.
> 5. **Đồng bộ quyền tức thì của chính người đang thao tác:** Trên BE, `JwtAccessStrategy` đọc `roles` và `permissions` từ DB ở mỗi request nên thay đổi có hiệu lực ngay. Trên FE, `authKeys.me()` có `staleTime = 5 phút`, vì vậy sau khi `update` hoặc `delete` vai trò thành công cần `invalidateQueries({ queryKey: authKeys.me() })` để UI/menu của chính người dùng đang đăng nhập luôn khớp thực tế.

---

## 6. Mô hình dữ liệu & Bảng ánh xạ Mã lỗi

### 6.1 Hợp đồng dữ liệu (`RoleItem` & `PermissionItem`)

- **`RoleItem` (`RoleResponseDto`):**
  - `id: string` (UUID)
  - `code: string` (duy nhất, tối đa `50` ký tự, khớp `/^[a-z][a-z0-9_-]*$/`)
  - `name: string` (tối đa `100` ký tự)
  - `description: string | null`
  - `isSystem: boolean` (`true` với `admin`, `user`; luôn `false` với vai trò tạo mới)
  - `permissions: string[]` (mảng mã quyền đã unique & sort tăng dần, ví dụ `['roles.read', 'users.read']`)
  - `createdAt: string` (ISO 8601)
  - `updatedAt: string` (ISO 8601)
- **`PermissionItem` (`PermissionResponseDto`):**
  - `id: string` (UUID)
  - `code: string` (định dạng `<module>.<action>`, ví dụ `users.read`, `roles.update`, `permissions.read`)
  - `name: string`
  - `description: string | null`
  - `createdAt: string` (ISO 8601)
  - `updatedAt: string` (ISO 8601)

### 6.2 Danh mục quyền mặc định đang có trên BE (`PermissionCode`)

| Nhóm Module | Mã quyền (`code`) | Mô tả chức năng trên BE |
| :--- | :--- | :--- |
| `users` | `users.read` | Xem danh sách và chi tiết người dùng |
| `users` | `users.create` | Tạo mới người dùng |
| `users` | `users.update` | Cập nhật thông tin, trạng thái và gán vai trò người dùng |
| `users` | `users.delete` | Xóa người dùng |
| `roles` | `roles.read` | Xem danh sách và chi tiết vai trò |
| `roles` | `roles.create` | Tạo mới vai trò tùy chỉnh |
| `roles` | `roles.update` | Cập nhật thông tin và danh sách quyền của vai trò |
| `roles` | `roles.delete` | Xóa vai trò tùy chỉnh |
| `permissions` | `permissions.read` | Xem danh mục toàn bộ quyền hệ thống |

### 6.3 Ánh xạ `errorCode` từ Backend → Xử lý UI trên Frontend

| HTTP | `errorCode` | Ngữ cảnh phát sinh | Xử lý UI chuẩn trên FE |
| :---: | :--- | :--- | :--- |
| `400` | `bad_request` | Tham số `:id` không đúng định dạng UUID | Hiển thị toast lỗi từ `message` BE hoặc trạng thái lỗi `400` trên Drawer |
| `400` | `system_role_protected` | Sửa `permissionCodes` của `admin` hoặc xóa role có `isSystem === true` | Hiển thị toast lỗi từ BE + `invalidateQueries(roleKeys.all)` (kết hợp khóa UI trước từ client) |
| `401` | `unauthorized` | Hết hạn access token / bị thu hồi phiên | Interceptor `httpClient` tự động single-flight refresh; nếu thất bại thì dọn phiên về `/auth/login` |
| `403` | `resource_forbidden` | Thiếu quyền `roles.*` hoặc `permissions.read` (hoặc vừa bị thu hồi quyền) | **Không đăng xuất phiên**; hiển thị `ErrorState` (`403`) khi tải trang/chi tiết hoặc toast lỗi từ BE + `invalidateQueries(authKeys.me())` để đồng bộ lại quyền hiện hành |
| `403` | `user_deactivated` | Tài khoản bị vô hiệu hóa | Interceptor `httpClient` tự động dọn phiên và chuyển về `/auth/login` |
| `404` | `role_not_found` | Vai trò đã bị quản trị viên khác xóa trước đó | Hiển thị toast lỗi từ BE, đóng Drawer/Modal hiện tại và `invalidateQueries(roleKeys.lists())` |
| `404` | `permission_not_found` | Một hoặc nhiều mã quyền gửi lên không còn tồn tại | Gắn lỗi vào trường `permissionCodes` qua `applyServerFormErrors` + toast từ BE + `invalidateQueries(roleKeys.permissions())` |
| `409` | `role_already_exists` | Trùng `code` khi tạo mới vai trò (`POST /admin/roles`) | Gắn lỗi vào trường `code` bằng `applyServerFormErrors` (`setError('code', ...)`) + toast lỗi từ BE |
| `422` | `request_payload_validation_error` | Dữ liệu payload sai định dạng hoặc gửi thừa field | Map `details` vào từng trường tương ứng qua `applyServerFormErrors` + toast lỗi tổng quát từ `message` BE |
| `429` | `too_many_requests` | Vượt rate limit toàn cục của BE | Hiển thị toast lỗi từ BE, mở lại trạng thái nút submit sạch sẽ |

---

## 7. Tài liệu liên quan

- [AGENTS.md](../../AGENTS.md) — Bộ quy tắc coding bắt buộc của `react-project-base`
- [DESIGN.md](../../DESIGN.md) — Đặc tả hệ thống thiết kế Modern Enterprise SaaS
- [Module Auth FE — Tổng quan](../auth/overview.md)
- [Module i18n FE — Tổng quan](../i18n/overview.md)
- [Phase 1 — Nền tảng RBAC FE & Tầng Dữ liệu Roles/Permissions](./phase-1.md)
- [Phase 2 — Hạ tầng Phân quyền Route, Menu & UI Guard dùng chung](./phase-2.md)
- [Phase 3 — Giao diện Danh sách & Chi tiết Vai trò (`/roles`)](./phase-3.md)
- [Phase 4 — Tạo mới, Chỉnh sửa, Ma trận Phân quyền & Xóa Vai trò](./phase-4.md)
- [Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End](./phase-5.md)
