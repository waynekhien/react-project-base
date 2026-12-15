# Phase 3 — Giao diện Danh sách & Chi tiết Vai trò (`/roles` + `RoleDetailDrawer` + URL Filter `nuqs`)

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module Roles](./overview.md)

---

## 1. Mục tiêu

Thay thế trang placeholder `PageInDevelopment` tại `src/pages/roles/roles.tsx` bằng giao diện **Quản lý Vai trò** chuẩn Modern Enterprise SaaS (`DESIGN.md`): hiển thị danh sách vai trò từ `GET /api/v1/admin/roles`, hỗ trợ tìm kiếm & lọc theo loại vai trò đồng bộ trên URL bằng `nuqs`, phân quyền hiển thị từng nút hành động, và Drawer xem chi tiết vai trò kèm ma trận quyền đã được gom nhóm theo module.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Lọc client-side trên dữ liệu `GET /admin/roles` + giữ state URL bằng `nuqs`:**
  - BE `GET /admin/roles` trả về toàn bộ mảng `RoleItem[]` (sắp xếp `isSystem DESC, code ASC`, không phân trang).
  - FE dùng `nuqs` qua hook dùng chung `useFilter` (`parseAsString` cho `search` và `parseAsStringLiteral` cho `type`: `'all' | 'system' | 'custom'`) để giữ bộ lọc khi tải lại trang hoặc chia sẻ link, kết hợp `filterBySearchQuery` (`src/lib/string.ts`) hỗ trợ tìm không dấu tiếng Việt trên `name`, `code`, `description` và `permissions`.
- **Thẩm mỹ Modern Enterprise SaaS (`DESIGN.md` & `.agents/rules/theming.md`):**
  - Bố cục `PageContainer` + `ProCard` (`variant="outlined"`, `className="shadow-sm"`), dùng 100% semantic tokens (`bg-surface`, `text-heading`, `text-foreground-muted`, `border-default`, `bg-surface-subtle`...), cấm `dark:*` và màu palette thô.
  - Mã vai trò (`code`) và mã quyền (`permissions`) hiển thị bằng `font-mono` (`text-xs`) dễ quét mắt; số lượng quyền dùng `tabular-nums`.
  - Dùng Filled icons cho CTA chính (`PlusCircleFilled` / `PlusOutlined` khi không có filled equivalent — ưu tiên `SafetyCertificateFilled`, `EditFilled`, `DeleteFilled`, `EyeFilled`, `ReloadOutlined`).
- **Xử lý ngày giờ tập trung (`.agents/rules/date-time.md`):** Định dạng `createdAt` và `updatedAt` bằng `formatDate(value, DATE_FORMATS.DISPLAY_DATE_TIME)` từ `src/lib/date.ts`; tuyệt đối cấm import `dayjs`.
- **Trạng thái rõ ràng & phân biệt `isPending` vs `isFetching` (`.agents/rules/tanstack-query.md`):**
  - `isPending` (lần đầu tải): hiển thị trạng thái loading của bảng / skeleton gọn gàng.
  - `isFetching` (bấm làm mới hoặc background refetch): chỉ quay icon ở nút Làm mới, không làm nháy trắng bảng.
  - Khi lỗi API: hiển thị `ErrorState` (`code={resolveErrorStateCode(error)}`, `fullScreen={false}`) kèm nút Thử lại (`refetch`). Nếu lỗi là `403 resource_forbidden`, đồng thời gọi `invalidateQueries(authKeys.me())` để cập nhật lại quyền thực tế của tài khoản.
- **One Component Per File (`rfce` — `AGENTS.md` Rule 4):** Tách rõ từng khối UI vào `src/pages/roles/components/` theo tên `kebab-case`, không viết helper component nội bộ trong cùng file `.tsx`.
- **Map callbacks chuẩn Rule 6 (`AGENTS.md`):** Dùng implicit return trong `.map()` JSX và dùng `role.id` / `permission.code` / `group.moduleKey` làm `key` (cấm dùng `index`).

---

## 3. Checklist đầu việc chi tiết

### 3.1. Bộ lọc URL & Hook quản lý trạng thái danh sách (`src/hooks/role/use-roles-filter.ts`)
- [x] **Tạo `src/hooks/role/use-roles-filter.ts`**
  - *Công việc:*
    - Dùng hook dùng chung `useFilter` (`src/hooks/common/use-filter.ts`) để quản lý 2 query params trên URL:
      - `search`: `parseAsString.withDefault('')` (từ khóa tìm kiếm)
      - `type`: `parseAsStringLiteral([RoleFilterType.ALL, RoleFilterType.SYSTEM, RoleFilterType.CUSTOM]).withDefault(RoleFilterType.ALL)`
    - Tính toán trực tiếp (derived state, không `useEffect`) danh sách đã lọc `filteredRoles` từ `roles` + `q` + `type` (dùng `filterBySearchQuery` từ `src/lib/string.ts`), kèm thống kê đếm nhanh (`totalCount`, `systemCount`, `customCount`) và helper `hasActiveFilters`, `resetFilters`.

### 3.2. Các Component con của trang Danh sách (`src/pages/roles/components/`)
- [x] **Tạo `src/pages/roles/components/role-type-badge.tsx`**
  - *Công việc:* Hiển thị `Tag` phân biệt vai trò hệ thống (`isSystem: true` → nhãn `Hệ thống` kèm icon khóa/khiên nhỏ) và vai trò tùy chỉnh (`isSystem: false` → nhãn `Tùy chỉnh`), dùng màu ngữ nghĩa của Ant Design (`color="processing"` / `color="default"`), hỗ trợ tự động Light/Dark mode.
- [x] **Tạo `src/pages/roles/components/role-toolbar.tsx`**
  - *Công việc:* Thanh lọc đặt trong `ProCard` phía trên bảng (responsive `flex-col gap-3 md:flex-row md:items-center md:justify-between`):
    - Ô tìm kiếm `Input` (`allowClear`, `prefix={<SearchOutlined />}`) tìm theo tên, mã hoặc mô tả vai trò.
    - Bộ lọc phân loại `Segmented` (Tất cả / Hệ thống / Tùy chỉnh kèm bộ đếm nhỏ) hoặc `Select` gọn trên mobile.
    - Nút **Xóa bộ lọc** (chỉ hiện khi `hasActiveFilters`) và nút **Làm mới** (`loading={isFetching && !isPending}`).
- [x] **Tạo `src/pages/roles/components/role-table.tsx`**
  - *Công việc:* Bảng `Table<RoleItem>` từ Ant Design (`rowKey="id"`, `scroll={{ x: 'max-content' }}`, phân trang client gọn hoặc `pagination={false}` nếu ít bản ghi — khuyến nghị cấu hình `pagination={{ hideOnSinglePage: true, showSizeChanger: false }}` để giữ bảng gọn khi số vai trò tăng lớn):
    - **Cột Vai trò:** Tên vai trò (`text-sm font-semibold text-heading`, bấm mở Drawer chi tiết) + dòng phụ chứa mã `code` (`font-mono text-xs text-foreground-muted`).
    - **Cột Loại:** `<RoleTypeBadge isSystem={role.isSystem} />`.
    - **Cột Mô tả:** Text tối đa 2 dòng có ellipsis tooltip hoặc hiển thị `—` (`DATE_EMPTY_FALLBACK` / dấu gạch ngang) khi `description === null`.
    - **Cột Quyền hạn:** Hiển thị tổng số quyền (`tabular-nums`) kèm tối đa 3 badge nhóm module / mã quyền rút gọn + `+N` (để bảng thoáng mắt, chi tiết xem đầy đủ trong Drawer).
    - **Cột Cập nhật:** `formatDate(role.updatedAt, DATE_FORMATS.DISPLAY_DATE_TIME)`.
    - **Cột Thao tác:**
      - Nút **Xem chi tiết** (`EyeFilled` / `Tooltip`): luôn hiển thị với người có `roles.read`.
      - Nút **Chỉnh sửa** (`EditFilled` / `Tooltip`): bọc bằng `PermissionGate` yêu cầu `roles.update`.
      - Nút **Xóa** (`DeleteFilled`, `danger`): bọc bằng `PermissionGate` yêu cầu `roles.delete`; khi `role.isSystem === true` thì **`disabled`** kèm `Tooltip` giải thích *"Không thể xóa vai trò mặc định của hệ thống"*.
    - **Trạng thái rỗng (`locale.emptyText`):** Khi có bộ lọc đang bật mà không có kết quả, hiển thị `<EmptySearch />` kèm nút đặt lại bộ lọc.

### 3.3. Drawer Xem Chi tiết Vai trò (`src/pages/roles/components/role-detail-drawer.tsx`)
- [x] **Tạo `src/pages/roles/components/role-detail-drawer.tsx`**
  - *Công việc:*
    - Nhận `roleId: string | null`, `open: boolean`, `onClose: () => void`, `onEdit?: (role: RoleItem) => void`, `onDelete?: (role: RoleItem) => void`.
    - Dùng `useQuery(roleDetailQueryOptions(roleId, open))` để luôn xem dữ liệu mới nhất từ `GET /admin/roles/:id` (có thể kết hợp `useQuery(permissionListQueryOptions(open && canReadPermissions))` để hiển thị cả `name` & `description` thân thiện của từng quyền thay vì chỉ hiển thị mã thô `users.read`; nếu thiếu `permissions.read`, fallback mượt về hiển thị danh sách mã quyền gom nhóm theo `<module>`).
    - Bố cục Drawer (`width` responsive `min(560px, 100vw)`):
      - Header: Tên vai trò + `<RoleTypeBadge />` + mã `code` (`font-mono`).
      - Banner `Alert` thông tin nhẹ nếu là role `admin` (nhắc nhở vai trò quản trị hệ thống luôn giữ toàn bộ quyền) hoặc role `user` (vai trò mặc định gán cho tài khoản mới đăng ký).
      - Khối thông tin chung (`Descriptions` hoặc grid semantic): Mã vai trò, Loại vai trò, Mô tả, Ngày tạo, Cập nhật lần cuối (`formatDate`).
      - Khối **Quyền được gán (`N` quyền)**: gom nhóm theo module (`users`, `roles`, `permissions`, ...); mỗi nhóm hiển thị trong card viền `border-default bg-surface-subtle/50` gồm danh sách quyền đang có. Nếu `permissions.length === 0`, hiển thị thông báo rõ ràng *"Vai trò này chưa được gán quyền quản trị nào"*.
      - Footer / Extra actions: Nút **Chỉnh sửa** (nếu có `roles.update`) và nút **Xóa** (nếu có `roles.delete` và `!role.isSystem`).

### 3.4. Lắp ráp Trang `/roles` (`src/pages/roles/roles.tsx`)
- [x] **Cập nhật `src/pages/roles/roles.tsx`**
  - *Công việc:*
    - Dùng `useDocumentTitle(translateCommon(ROUTE_TITLE_KEYS.ROLES))` nếu cần đồng bộ tiêu đề trình duyệt (hoặc theo quy ước chung của `PageContainer`).
    - Gọi `useQuery(roleListQueryOptions())` và `useRolesFilter(roles)`.
    - `PageContainer`:
      - `title={translateCommon(ROUTE_TITLE_KEYS.ROLES)}`
      - `extra`: Nút **Tạo vai trò** (`type="primary"`, bọc `<PermissionGate requiredPermissions={[PERMISSION_CODE.ROLES_CREATE]}>`) mở Drawer tạo mới (gắn wiring hoàn chỉnh ở Phase 4).
    - Khi `isError && !roles`: hiển thị `<ErrorState code={resolveErrorStateCode(error)} fullScreen={false} actions={...} />`.
    - Quản lý state mở `RoleDetailDrawer` (`selectedRoleId`), chuẩn bị sẵn callback `onEdit` & `onDelete` cho Phase 4.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/constants/i18n.constant.ts` & `src/lib/i18n.ts` | Đăng ký namespace `I18N_NAMESPACES.ROLES` (`en` / `vi`) |
| Mới | `src/locales/en/roles.json` & `src/locales/vi/roles.json` | Bộ từ điển song ngữ cho toàn bộ UI danh sách & chi tiết vai trò |
| Sửa | `src/constants/rbac.constant.ts` & `src/lib/rbac.ts` | Bổ sung hằng số lọc/UI, `getPermissionModuleLabel` và `groupPermissionCodesByModule` |
| Mới | `src/hooks/auth/use-sync-auth-on-forbidden.ts` | Hook tái sử dụng tự invalidate `authKeys.me()` khi nhận `403 resource_forbidden` |
| Mới | `src/hooks/role/use-roles-filter.ts` | Quản lý URL query params (`useFilter`: `search`, `type`) và lọc client-side danh sách vai trò |
| Mới | `src/pages/roles/components/role-type-badge.tsx` | Badge phân biệt vai trò `Hệ thống` / `Tùy chỉnh` (`rfce`) |
| Mới | `src/pages/roles/components/role-toolbar.tsx` | Thanh tìm kiếm, bộ lọc loại vai trò và nút làm mới (`rfce`) |
| Mới | `src/pages/roles/components/role-table.tsx` | Bảng danh sách vai trò với nút hành động theo quyền (`rfce`) |
| Mới | `src/pages/roles/components/role-detail-drawer.tsx` | Drawer xem chi tiết vai trò và quyền gom nhóm theo module (`rfce`) |
| Sửa | `src/pages/roles/roles.tsx` | Thay `PageInDevelopment` bằng giao diện Quản lý Vai trò hoàn chỉnh |

---

## 5. Tiêu chí hoàn thành Phase 3

- [x] Truy cập `/roles` bằng tài khoản có `roles.read` hiển thị đúng danh sách vai trò từ BE (`admin`, `user` lên trước, tiếp theo các vai trò tùy chỉnh theo `code ASC`).
- [x] Gõ tìm kiếm (kể cả tiếng Việt không dấu) và chọn lọc `Hệ thống` / `Tùy chỉnh` cập nhật URL (`?search=...&type=...`); F5 vẫn giữ nguyên kết quả lọc.
- [x] Bấm vào tên vai trò hoặc nút **Xem chi tiết** mở `RoleDetailDrawer`, gọi `GET /admin/roles/:id` và hiển thị quyền gom nhóm rõ ràng kể cả khi user không có `permissions.read`.
- [x] Nút **Xóa** bị vô hiệu hóa kèm `Tooltip` giải thích đối với `admin` và `user`; các nút Tạo/Sửa/Xóa ẩn sạch khi tài khoản không có quyền tương ứng.
- [x] Giao diện dùng 100% semantic tokens (không `dark:*`), hiển thị đẹp trên Light/Dark mode và màn hình Mobile `375px`; `yarn lint` & `yarn build` sạch lỗi.
