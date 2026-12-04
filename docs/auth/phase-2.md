# Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Header User Menu

- **Trạng thái:** `[ ]` Chưa thực hiện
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
- [ ] **Tạo `src/store/slices/auth.slice.ts`**
  - *Cần làm:* Khai báo `interface AuthState { isAuthenticated: boolean }`; tạo 2 event actions `sessionEstablished` (`isAuthenticated = true`) và `sessionCleared` (`isAuthenticated = false`).
  - *Tác dụng:* Cung cấp tín hiệu phiên đăng nhập tức thì, serializable và thuần khiết cho toàn bộ app.
- [ ] **Đăng ký `authReducer` và khởi tạo `preloadedState` trong `src/store/index.ts`**
  - *Cần làm:* Thêm `auth: authReducer` vào `rootReducer`; khởi tạo `preloadedState.auth = { isAuthenticated: hasStoredTokens() }` (đọc từ `src/lib/auth-token.ts` ở tầng bootstrap store, không đặt trong reducer).
  - *Tác dụng:* Tránh nháy màn hình `/auth/login` khi F5 reload trang trong lúc trình duyệt đã có token.
- [ ] **Kết nối callback `onAuthSessionExpired` giữa `http-client.ts`, `store` và `queryClient`**
  - *Cần làm:* Export `queryClient` dùng chung (ví dụ từ `src/lib/query-client.ts` và sử dụng trong `src/providers/react-query.tsx`), đăng ký listener dọn phiên tập trung: khi `http-client` phát hiện refresh thất bại hoặc `403 user_deactivated` → gọi `clearAuthTokens()`, `store.dispatch(sessionCleared())`, `queryClient.clear()`.
  - *Tác dụng:* Bảo đảm không rò rỉ cache dữ liệu của user cũ sang user mới và tự động đưa người dùng về `/auth/login` thông qua `ProtectedRoute`.

### 3.2. Custom Hook `useAuth` dùng chung
- [ ] **Tạo `src/hooks/use-auth.ts`**
  - *Cần làm:*
    - Đọc `isAuthenticated` từ `useAppSelector((state) => state.auth.isAuthenticated)`.
    - Gọi `useQuery(authMeQueryOptions(isAuthenticated))` để lấy `user`, `isPending`, `isError`, `refetch`.
    - Cung cấp helper kiểm tra quyền/vai trò (`hasRole(roleCode)`, `hasPermission(permissionCode)`) dựa trên `user?.roles` và `user?.permissions`.
    - Cung cấp thao tác `logout()` (gọi `POST /auth/logout` với `getRefreshToken()`, luôn dọn token + dispatch `sessionCleared()` + `queryClient.clear()` dù API lỗi mạng hay token đã hết hạn) và `logoutAll()` (`POST /auth/logout-all`).
  - *Tác dụng:* Gom logic xác thực dùng chung cho `ProtectedRoute`, `HeaderUserMenu`, trang Hồ sơ tài khoản và các tính năng phân quyền về sau (tránh duplicate code).

### 3.3. Route Guards & Cập nhật Định tuyến
- [ ] **Cập nhật `src/constants/routes.constant.ts`**
  - *Cần làm:* Thêm `ROUTES.ACCOUNT = '/account'` và `ROUTE_TITLES.ACCOUNT = 'Tài khoản'`.
- [ ] **Tạo `src/components/protected-route.tsx`**
  - *Cần làm:*
    - Nếu `!isAuthenticated`: `<Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />`.
    - Trong lúc đang tải `GET /auth/me` lần đầu (`isPending && !user`): hiển thị `<PageLoading />`.
    - Khi có dữ liệu `user`: render `<Outlet />`.
  - *Tác dụng:* Đảm bảo mọi màn hình bên trong `MainLayout` đều đã xác thực và có sẵn dữ liệu người dùng hợp lệ; tự quay lại đúng trang cũ sau khi đăng nhập lại.
- [ ] **Tạo `src/components/guest-route.tsx`**
  - *Cần làm:* Nếu `isAuthenticated`: `<Navigate to={ROUTES.HOME} replace />`; ngược lại render `<Outlet />`.
  - *Tác dụng:* Ngăn người dùng đã đăng nhập quay lại `/auth/login` hoặc `/auth/register`.
- [ ] **Cập nhật `src/app.tsx`**
  - *Cần làm:* Bọc nhánh `AuthLayout` bằng `<Route element={<GuestRoute />}>`, bọc nhánh `MainLayout` bằng `<Route element={<ProtectedRoute />}>`, và khai báo lazy route `ROUTES.ACCOUNT` (`AccountPage` sẽ hoàn thiện chi tiết ở Phase 4).

### 3.4. Header User Menu trên `MainLayout`
- [ ] **Tạo `src/components/header-user-menu.tsx`**
  - *Cần làm:*
    - Hiển thị avatar chữ cái đầu (tách helper `getUserInitials` ra `src/lib/` nếu dùng ở từ 2 nơi trở lên) + `user.name` (ẩn tên trên mobile nhỏ để gọn header).
    - Menu `<Dropdown>` gồm:
      - Thông tin tóm tắt (`user.name`, `user.email`)
      - "Thông tin tài khoản" → điều hướng tới `ROUTES.ACCOUNT`
      - "Đăng xuất" → gọi `logout()` và thông báo qua `App.useApp()`
      - "Đăng xuất mọi thiết bị" → xác nhận bằng `modal.confirm(...)` rồi gọi `logoutAll()`
- [ ] **Gắn `HeaderUserMenu` vào `src/layouts/main-layout.tsx`**
  - *Cần làm:* Dùng prop `actionsRender` (hoặc `avatarProps` / khu vực phải của header `ProLayout`) để hiển thị `HeaderUserMenu` đồng bộ trên cả 3 chế độ `Mix`, `Side`, `Top` và tương thích Light/Dark mode.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/lib/query-client.ts` | Tách instance `queryClient` dùng chung cho Provider và session cleanup |
| Sửa | `src/providers/react-query.tsx` | Import `queryClient` từ `src/lib/query-client.ts` |
| Mới | `src/store/slices/auth.slice.ts` | Global client state `isAuthenticated` (`sessionEstablished`, `sessionCleared`) |
| Sửa | `src/store/index.ts` | Đăng ký `authReducer` và `preloadedState.auth` |
| Sửa | `src/lib/http-client.ts` | Kết nối handler dọn phiên khi refresh thất bại / `403 user_deactivated` |
| Mới | `src/hooks/use-auth.ts` | Hook dùng chung truy cập `user`, `isAuthenticated`, `hasRole`, `logout`, `logoutAll` |
| Sửa | `src/constants/routes.constant.ts` | Bổ sung `ROUTES.ACCOUNT` & `ROUTE_TITLES.ACCOUNT` |
| Mới | `src/components/protected-route.tsx` | Guard cho các route yêu cầu đăng nhập |
| Mới | `src/components/guest-route.tsx` | Guard cho các route `/auth/*` |
| Mới | `src/components/header-user-menu.tsx` | Menu tài khoản & đăng xuất trên thanh header |
| Sửa | `src/layouts/main-layout.tsx` | Tích hợp `HeaderUserMenu` trên header `ProLayout` |
| Sửa | `src/app.tsx` | Áp dụng `GuestRoute`, `ProtectedRoute` và khai báo route `ROUTES.ACCOUNT` |

---

## 5. Tiêu chí kiểm chứng (Acceptance Criteria)

- [ ] Truy cập `/` hoặc `/settings` khi chưa có token → tự động chuyển hướng sang `/auth/login` kèm `state.from`.
- [ ] Truy cập `/auth/login` hoặc `/auth/register` khi đã đăng nhập → tự động chuyển hướng về `/`.
- [ ] Reload trình duyệt (`F5`) khi đang có token hợp lệ → hiển thị loading ngắn, nạp `GET /auth/me` thành công và giữ nguyên trang hiện tại.
- [ ] Bấm "Đăng xuất" hoặc "Đăng xuất mọi thiết bị" từ `HeaderUserMenu` → gọi đúng API, xóa sạch token + cache TanStack Query và chuyển về `/auth/login`.
- [ ] `yarn lint` và `yarn build` không lỗi, không có `UserProfile` nằm trong Redux DevTools.
