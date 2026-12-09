# Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Menu Người dùng

- **Trạng thái:** `[x]` Đã hoàn thành
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)

---

## 1. Mục tiêu

Kết nối tầng Auth Service (Phase 1) vào vòng đời ứng dụng React: quản lý trạng thái phiên toàn cục trong Redux (tối thiểu, đúng ranh giới state), bảo vệ các route riêng tư và route khách (`ProtectedRoute` / `GuestRoute`), xử lý đồng bộ khi phiên hết hạn từ Axios interceptor, và bổ sung menu người dùng trên header `MainLayout`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [redux.md](../../.agents/rules/redux.md):
  - **Không lưu `UserProfile` vào Redux slice.** Redux chỉ giữ trạng thái client tối thiểu (`isAuthenticated: boolean`) để điều phối route guard và phản ứng tức thì khi login/logout/session expired; thông tin chi tiết người dùng đọc trực tiếp từ TanStack Query (`authKeys.me()`).
  - Bắt buộc dùng `useAppDispatch` / `useAppSelector` (chọn từng trường nguyên tử), đặt tên action theo sự kiện (`sessionEstablished`, `sessionCleared`), reducer thuần khiết không gọi `localStorage` bên trong reducer.
- Tuân thủ [AGENTS.md](../../AGENTS.md) & [DESIGN.md](../../DESIGN.md):
  - Mỗi component là 1 file `.tsx` riêng (`kebab-case`, `rfce`).
  - Dùng semantic tokens (`bg-surface`, `text-heading`, `hover:bg-surface-hover`...), không dùng màu thô hay `dark:*`.
  - Dùng `App.useApp()` cho `message` / `modal`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Redux Auth Slice & Đồng bộ vòng đời phiên
- [x] **Tạo `src/store/slices/auth.slice.ts`**
  - *Đã làm:* Khai báo `interface AuthState { isAuthenticated: boolean }` với 2 event actions `sessionEstablished` (`isAuthenticated = true`) và `sessionCleared` (`isAuthenticated = false`).
- [x] **Đăng ký `authReducer` và khởi tạo `preloadedState` trong `src/store/index.ts`**
  - *Đã làm:* Đăng ký `auth: authReducer` vào `rootReducer` và khởi tạo `preloadedState.auth = { isAuthenticated: hasStoredTokens() }`.
- [x] **Kết nối đồng bộ hết phiên & đa tab qua `src/providers/auth.tsx` và `src/lib/query-client.ts`**
  - *Đã làm:* Tách `queryClient` dùng chung ra `src/lib/query-client.ts` (không retry các mã lỗi `4xx`), đăng ký `registerAuthSessionExpiredListener` và `subscribeAuthTokenStorageChanges` trong `AuthProvider` để tự đồng bộ dọn cache, dispatch `sessionCleared()`, thông báo toast và đồng bộ đăng nhập/đăng xuất giữa các tab cùng origin.

### 3.2. Custom Hook `useAuth` dùng chung
- [x] **Tạo `src/hooks/auth/use-auth.ts`**
  - *Đã làm:*
    - Đọc `isAuthenticated` từ `useAppSelector((state) => state.auth.isAuthenticated)` và gọi `useQuery(authMeQueryOptions(isAuthenticated))`.
    - Cung cấp `hasRole(roleCode)`, `hasPermission(permissionCode)`, `logout()` (gọi `POST /auth/logout` với `getRefreshToken()`, luôn dọn phiên cục bộ dù API lỗi hoặc token đã hết hạn) và `logoutAll()` (gọi `POST /auth/logout-all`, dọn phiên khi thành công, giữ phiên + hiển thị lỗi nếu thất bại).

### 3.3. Route Guards & Cập nhật Định tuyến
- [x] **Cập nhật `src/constants/routes.constant.ts`**
  - *Đã làm:* Bổ sung `ROUTES.ACCOUNT = '/account'` và `ROUTE_TITLES.ACCOUNT = 'Hồ sơ'`.
- [x] **Tạo `src/components/auth/protected-route.tsx` và `src/components/auth/session-verify-error.tsx`**
  - *Đã làm:*
    - Khi `!isAuthenticated`: `<Navigate to={ROUTES.LOGIN} replace />` (không truyền `state.from` để sau khi đăng nhập lại luôn vào trang chủ `/`, tránh mở lại trang phân quyền của tài khoản trước).
    - Khi `isPending && !user`: hiển thị `<PageLoading />`.
    - Khi `isError && !user`: hiển thị `<SessionVerifyError />` (dùng `<ErrorState />` có nút Thử lại và Đăng xuất).
    - Khi có `user`: render `<Outlet />`.
- [x] **Tạo `src/components/auth/guest-route.tsx`**
  - *Đã làm:* Nếu `isAuthenticated`: `<Navigate to={ROUTES.HOME} replace />`; ngược lại render `<Outlet />`.
- [x] **Cập nhật `src/app.tsx`**
  - *Đã làm:* Bọc `AuthLayout` bằng `<Route element={<GuestRoute />}>`, bọc `MainLayout` bằng `<Route element={<ProtectedRoute />}>` và khai báo lazy route `ROUTES.ACCOUNT`.

### 3.4. Menu Người dùng trên `MainLayout`
- [x] **Tạo `src/components/layout/menu-user-info.tsx`**
  - *Đã làm:*
    - Tách helper chữ cái đầu dùng chung ra `src/lib/avatar.ts` (`getAvatarInitials`).
    - Hiển thị avatar chữ cái đầu + tên + email, hỗ trợ cả 2 vị trí `HEADER` và `SIDER` (gồm trạng thái thu gọn có `Tooltip`).
    - Menu `<Dropdown>` gồm: thông tin tóm tắt (`user.name`, `user.email`), **"Hồ sơ"** → `ROUTES.ACCOUNT`, **"Đăng xuất"** (icon `RightSquareFilled`, danger) → gọi `logout()`. *(Thao tác "Đăng xuất mọi thiết bị" được bố trí tại tab Bảo mật của `/account`.)*
- [x] **Gắn `MenuUserInfo` vào `src/layouts/main-layout.tsx`**
  - *Đã làm:* Gắn qua `avatarProps.render` trên `ProLayout`, tự thích ứng cả 3 chế độ `Mix`, `Side`, `Top` và chế độ Sáng/Tối.

---

## 4. Danh sách file thực tế đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/lib/query-client.ts` | Instance `queryClient` dùng chung cho Provider và session cleanup |
| Mới | `src/lib/avatar.ts` | Helper `getAvatarInitials` dùng chung cho header & trang tài khoản |
| Sửa | `src/providers/react-query.tsx` | Import `queryClient` từ `src/lib/query-client.ts` |
| Mới | `src/providers/auth.tsx` | Listener hết phiên từ `http-client` và đồng bộ `storage` xuyên tab |
| Mới | `src/store/slices/auth.slice.ts` | Global client state `isAuthenticated` (`sessionEstablished`, `sessionCleared`) |
| Sửa | `src/store/index.ts` | Đăng ký `authReducer` và `preloadedState.auth` |
| Sửa | `src/lib/http-client.ts` | Kết nối `registerAuthSessionExpiredListener` và cross-tab lock/epoch |
| Mới | `src/hooks/auth/use-auth.ts` | Hook dùng chung truy cập `user`, `isAuthenticated`, `hasRole`, `hasPermission`, `logout`, `logoutAll` |
| Sửa | `src/constants/routes.constant.ts` | Bổ sung `ROUTES.ACCOUNT` & `ROUTE_TITLES.ACCOUNT` |
| Mới | `src/components/auth/protected-route.tsx` | Guard cho các route yêu cầu đăng nhập |
| Mới | `src/components/auth/session-verify-error.tsx` | Màn hình lỗi xác thực phiên khi `GET /auth/me` thất bại |
| Mới | `src/components/auth/guest-route.tsx` | Guard cho các route `/auth/*` |
| Mới | `src/components/layout/menu-user-info.tsx` | Menu tài khoản & đăng xuất trên `MainLayout` |
| Sửa | `src/layouts/main-layout.tsx` | Tích hợp `MenuUserInfo` qua `avatarProps` của `ProLayout` |
| Sửa | `src/app.tsx` | Áp dụng `GuestRoute`, `ProtectedRoute` và khai báo route `ROUTES.ACCOUNT` |

---

## 5. Kết quả kiểm chứng

- [x] Truy cập `/` hoặc `/settings` khi chưa có token → tự động chuyển hướng sang `/auth/login`.
- [x] Truy cập `/auth/login` hoặc `/auth/register` khi đã đăng nhập → tự động chuyển hướng về `/`.
- [x] Reload trình duyệt (`F5`) khi đang có token hợp lệ → nạp `GET /auth/me` thành công và giữ nguyên trang hiện tại.
- [x] Bấm "Đăng xuất" từ `MenuUserInfo` → gọi `POST /auth/logout`, xóa sạch token + cache TanStack Query và chuyển về `/auth/login`; đăng nhập lại luôn vào `/`.
- [x] `yarn lint` và `yarn build` đạt `0 warnings, 0 errors`, không lưu `UserProfile` trong Redux store.
