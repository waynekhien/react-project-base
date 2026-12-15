# Phase 2 — Hạ tầng Phân quyền Dùng chung: `useAuth` nâng cao, `PermissionRoute`, `PermissionGate` & Lọc Menu/Search

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module Roles](./overview.md)

---

## 1. Mục tiêu

Xây dựng lớp bảo vệ phân quyền dùng chung toàn ứng dụng trên Frontend dựa trên `user.roles` và `user.permissions` từ `GET /auth/me`, giúp:
1. Ẩn tự động các mục menu điều hướng và mục tìm kiếm nhanh mà người dùng không có quyền truy cập (`/roles`, `/users` và các trang quản trị tương lai).
2. Chặn truy cập trực tiếp bằng URL (gõ `/roles` hoặc `/users` trên thanh địa chỉ) với màn hình **403 Forbidden** thân thiện, giữ nguyên shell `MainLayout`.
3. Cung cấp component khai báo `<PermissionGate>` để bật/tắt gọn gàng các nút hành động (`Tạo`, `Sửa`, `Xóa`) trong mọi trang mà không lặp lại logic điều kiện.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Đồng nhất ngữ nghĩa kiểm tra quyền với `RbacGuard` của Backend:**
  - `requiredRoles`: thỏa mãn nếu user có **ít nhất 1** vai trò trong danh sách (**OR** — `hasAnyRole`).
  - `requiredPermissions`: mặc định thỏa mãn nếu user có **tất cả** quyền trong danh sách (**AND** — `hasAllPermissions`); hỗ trợ tùy chọn `matchMode?: 'all' | 'any'` (dùng hằng số `PermissionMatchMode`) khi UI cần hiển thị nếu có bất kỳ quyền nào trong một nhóm.
- **Hiển thị 403 trong `MainLayout` thay vì redirect âm thầm:** Khi người dùng gõ trực tiếp `/roles` mà thiếu quyền `roles.read`, `PermissionRoute` render `<ErrorState code={ErrorStateCode.FORBIDDEN} fullScreen={false} actions={...} />` ngay trong vùng nội dung của `MainLayout` kèm nút quay về `/` (thay vì đẩy đi không rõ lý do hoặc trắng màn hình).
- **Bảo mật chiều sâu (Defense in Depth):** Phân quyền trên FE chỉ nhằm tối ưu trải nghiệm người dùng; Backend `RbacGuard` vẫn là nguồn kiểm soát cuối cùng. Do đó các trang admin vẫn luôn xử lý tốt phản hồi `403 resource_forbidden` nếu quyền của người dùng vừa bị thu hồi trong lúc đang mở trang.
- **Một component mỗi file (`rfce` — `AGENTS.md` Rule 4):** Tách riêng `permission-route.tsx` và `permission-gate.tsx` trong `src/components/auth/`.
- **Metadata tập trung, không đóng băng chuỗi dịch (`.agents/rules/i18n.md`):** Khai báo `requiredPermissions` trong `src/constants/layout.constant.ts` (hoặc cấu hình route metadata) để cả Sidebar (`createLayoutRouteConfig`) và `MenuSearchDialog` cùng dùng chung một điều kiện hiển thị, tránh lệch giữa Sidebar và ô tìm kiếm nhanh.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Mở rộng `useAuth` (`src/hooks/auth/use-auth.ts`)
- [x] **Cập nhật `src/hooks/auth/use-auth.ts`**
  - *Công việc:*
    - Tái sử dụng các helper từ `src/lib/rbac.ts` thay cho logic inline `Boolean(user?.roles.includes(...))`.
    - Bổ sung vào `UseAuthResult`:
      - `hasAnyRole: (roleCodes: readonly string[]) => boolean`
      - `hasAllPermissions: (permissionCodes: readonly string[]) => boolean`
      - `hasAnyPermission: (permissionCodes: readonly string[]) => boolean`
    - Giữ nguyên `hasRole` và `hasPermission` tương thích ngược 100% với code hiện có.

### 3.2. Component UI Guard tái sử dụng (`src/components/auth/permission-gate.tsx`)
- [x] **Tạo `src/components/auth/permission-gate.tsx`**
  - *Công việc:*
    - Props tường minh `PermissionGateProps`:
      - `requiredRoles?: readonly string[]`
      - `requiredPermissions?: readonly string[]`
      - `matchMode?: PermissionMatchMode` (mặc định `PermissionMatchMode.ALL`)
      - `fallback?: ReactNode` (mặc định `null`)
      - `children: ReactNode`
    - Gọi `useAuth()` để kiểm tra điều kiện truy cập: nếu thỏa mãn trả `children`, ngược lại trả `fallback`.
    - Tách hàm thuần đánh giá quyền `canAccessByRbac(user, requirements)` vào `src/lib/rbac.ts` để dùng chung cho cả `PermissionGate`, `PermissionRoute`, `MainLayout` và `MenuSearchDialog`.

### 3.3. Route Guard phân quyền (`src/components/auth/permission-route.tsx`)
- [x] **Tạo `src/components/auth/permission-route.tsx`**
  - *Công việc:*
    - Props tường minh `PermissionRouteProps`:
      - `requiredRoles?: readonly string[]`
      - `requiredPermissions?: readonly string[]`
      - `matchMode?: PermissionMatchMode`
    - Đặt **bên trong** `<ProtectedRoute>` và `<MainLayout>` trong `src/app.tsx` (nên tại thời điểm render đã có `user` từ `useAuth()`).
    - Nếu không thỏa mãn `canAccessByRbac(...)`, render `<ErrorState code={ErrorStateCode.FORBIDDEN} fullScreen={false} actions={<Button type="primary" icon={<HomeFilled />} onClick={() => void navigate(ROUTES.HOME)}>{translate('actions.backHome')}</Button>} />`.
    - Nếu thỏa mãn, render `<Outlet />`.

### 3.4. Lọc Sidebar Menu & `MenuSearchDialog` theo quyền
- [x] **Cập nhật `src/constants/routes.constant.ts` & `src/constants/layout.constant.ts`**
  - *Công việc:*
    - Khai báo `ROUTE_REQUIRED_PERMISSIONS` (`USERS: [PERMISSION_CODE.USERS_READ]`, `ROLES: [PERMISSION_CODE.ROLES_READ]`) làm single source of truth trong `src/constants/routes.constant.ts`.
    - Bổ sung trường tùy chọn `requiredPermissions?: readonly PermissionCode[]` vào `MenuSearchItemConfig` và cấu hình mục menu:
      - `ROUTES.USERS` → `requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.USERS`
      - `ROUTES.ROLES` → `requiredPermissions: ROUTE_REQUIRED_PERMISSIONS.ROLES`
      - `ROUTES.HOME`, `ROUTES.SETTINGS`, `ROUTES.ACCOUNT` → không yêu cầu admin permission (mọi user đã đăng nhập đều thấy).
    - Cập nhật `createLayoutRouteConfig(translate: CommonTranslator, subject?: RbacSubject | null)` để lọc các route con không thỏa mãn `requiredPermissions` khỏi Sidebar `ProLayout`.
- [x] **Cập nhật `src/layouts/main-layout.tsx`**
  - *Công việc:*
    - Lấy `user` từ `useAuth()` và truyền `user` vào `useMemo(() => createLayoutRouteConfig(translate, user), [translate, user])`.
- [x] **Cập nhật `src/components/layout/menu-search-dialog.tsx`**
  - *Công việc:*
    - Lấy `user` từ `useAuth()`, lọc `MENU_SEARCH_ITEM_CONFIGS` qua `canAccessByRbac(...)` trước khi chạy `filterBySearchQuery` để người dùng không thấy kết quả tìm kiếm dẫn tới trang họ không có quyền vào.

### 3.5. Áp dụng `PermissionRoute` trong `src/app.tsx`
- [x] **Cập nhật `src/app.tsx`**
  - *Công việc:*
    - Bọc route `/users` trong `<Route element={<PermissionRoute requiredPermissions={[PERMISSION_CODE.USERS_READ]} />}>`.
    - Bọc route `/roles` trong `<Route element={<PermissionRoute requiredPermissions={[PERMISSION_CODE.ROLES_READ]} />}>`.
    - Giữ nguyên `/`, `/settings`, `/account` truy cập tự do cho mọi tài khoản đã đăng nhập.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/hooks/auth/use-auth.ts` | Tái sử dụng `src/lib/rbac.ts` và bổ sung `hasAnyRole`, `hasAllPermissions`, `hasAnyPermission` |
| Mới | `src/components/auth/permission-gate.tsx` | Component ẩn/hiện phần tử UI theo role/permission (`rfce`) |
| Mới | `src/components/auth/permission-route.tsx` | Route guard phân quyền, render `ErrorState` 403 bên trong `MainLayout` (`rfce`) |
| Sửa | `src/constants/routes.constant.ts` | Khai báo `ROUTE_REQUIRED_PERMISSIONS` làm single source of truth cho `USERS` & `ROLES` |
| Sửa | `src/constants/layout.constant.ts` | Gắn `requiredPermissions` cho `USERS` & `ROLES` và lọc danh sách menu trong `createLayoutRouteConfig` |
| Sửa | `src/layouts/main-layout.tsx` | Truyền `user` của `useAuth()` vào `createLayoutRouteConfig` |
| Sửa | `src/components/layout/menu-search-dialog.tsx` | Lọc các trang trong hộp tìm kiếm nhanh theo quyền hiện có của người dùng |
| Sửa | `src/app.tsx` | Bọc route `/roles` và `/users` bằng `PermissionRoute` |

---

## 5. Tiêu chí hoàn thành Phase 2

- [x] Đăng nhập tài khoản vai trò `user` (`permissions: []`): Sidebar và `MenuSearchDialog` **không hiển thị** mục `User management` và `Roles`; gõ trực tiếp `/roles` hoặc `/users` hiển thị màn hình `403 Access denied` kèm nút `Back to home` hoạt động đúng trên cả Light & Dark mode.
- [x] Đăng nhập tài khoản có quyền `roles.read` (như `admin`): Sidebar và `MenuSearchDialog` hiển thị `Roles`, vào được `/roles` bình thường.
- [x] Khi thay đổi ngôn ngữ `en` ↔ `vi`, nhãn menu, `MenuSearchDialog` và màn hình 403 tự cập nhật tức thì.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
