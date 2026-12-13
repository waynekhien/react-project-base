# Tài liệu Tổng quan & Kế hoạch Triển khai Module Auth — `react-project-base` (FE)

Tài liệu tổng hợp kiến trúc, đầu mục API kết nối với `nest-base`, quy ước kỹ thuật và **theo dõi tiến độ triển khai theo từng Phase** cho module **Đăng nhập**, **Đăng ký**, **Xem & Cập nhật thông tin tài khoản**, **Đổi mật khẩu** và **Quản lý phiên** trên Frontend.

Quy ước trạng thái:
- `[x]` — Đã hoàn thành và kiểm chứng
- `[ ]` — Chưa thực hiện

---

## 1. Tổng quan tiến độ các Phase

### Hạ tầng nền tảng sẵn có
- [x] Khung định tuyến `/auth/login`, `/auth/register`, `/auth/forgot-password` và redirect tự động (`/auth`, `/login`, `/register`, `/forgot-password`) trong `src/constants/routes.constant.ts` & `src/app.tsx`
- [x] Bố cục `AuthLayout` chia 2 cột 50/50 responsive (`src/layouts/auth-layout.tsx`) kèm `AuthIllustration` tự đồng bộ Light/Dark & `colorPrimary` (`src/constants/auth.constant.ts`)
- [x] Các Provider toàn cục đã sẵn sàng: `AntdProvider`, `ReactQueryProvider` (TanStack Query v5), `ReduxProvider` (Redux Toolkit), `RouterProvider` (React Router v7)

### Danh sách các Phase triển khai
- [x] [Phase 1 — Nền tảng HTTP Client, Token Storage & Auth Service (`Axios` + `TanStack Query`)](./phase-1.md)
- [x] [Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Menu Người dùng](./phase-2.md)
- [x] [Phase 3 — Giao diện Đăng nhập & Đăng ký (`React Hook Form` + `Zod v4` + `Ant Design`)](./phase-3.md)
- [x] [Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu](./phase-4.md)
- [ ] [Phase 5 — Kiểm chứng End-to-End, Đồng bộ Theme/Responsive & Hardening FE](./phase-5.md)

---

## 2. Chi tiết nhanh các phần việc theo từng Phase

### Phase 1 — Nền tảng HTTP Client, Token Storage & Auth Service ([chi tiết](./phase-1.md))
- [x] Cấu hình `VITE_API_BASE_URL` trong `.env.example` và `src/constants/env.constant.ts`
- [x] Khai báo hằng số API endpoints (`src/constants/api.constant.ts`), Query Keys (`src/constants/query-key.constant.ts`) và quy tắc validate Auth (`src/constants/auth-validation.constant.ts`)
- [x] Định nghĩa đầy đủ TypeScript types cho API wrapper & Auth (`src/types/api.type.ts`, `src/types/auth.type.ts` — gồm `UserGender`, `UserProfile`, `LoginResponseData`, payloads)
- [x] Xây dựng `src/lib/auth-token.ts` (lưu/đọc/xóa cặp token) và `src/lib/api-error.ts` (chuẩn hóa lỗi Axios không dùng `any`)
- [x] Xây dựng `src/lib/http-client.ts` với Request Interceptor gắn `Authorization: Bearer` và Response Interceptor **Single-Flight Refresh Queue** cho `POST /auth/refresh`
- [x] Xây dựng tầng TanStack Query v5 (`src/services/auth/`: `auth.keys.ts`, `auth.service.ts`, `auth.queries.ts`, `auth.mutations.ts`)

### Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Menu Người dùng ([chi tiết](./phase-2.md))
- [x] Tạo `src/store/slices/auth.slice.ts` lưu cờ trạng thái phiên tối thiểu (`isAuthenticated`, không nhân bản `UserProfile` vào Redux) và đăng ký vào `src/store/index.ts`
- [x] Đồng bộ sự kiện hết phiên / thu hồi token từ `http-client` và sự kiện `storage` đa tab qua `src/providers/auth.tsx` về Redux, `auth-token` và `queryClient.clear()`
- [x] Tạo custom hook dùng chung `src/hooks/auth/use-auth.ts` gom trạng thái phiên, `GET /auth/me`, kiểm tra quyền (`hasRole`/`hasPermission`), đăng xuất 1 thiết bị và đăng xuất mọi thiết bị
- [x] Xây dựng `ProtectedRoute` (`src/components/auth/protected-route.tsx`), `GuestRoute` (`src/components/auth/guest-route.tsx`) và `SessionVerifyError` (`src/components/auth/session-verify-error.tsx`), cập nhật định tuyến trong `src/app.tsx` và `src/constants/routes.constant.ts`
- [x] Tích hợp User Dropdown Menu trên `MainLayout` (`src/components/layout/menu-user-info.tsx`): xem tên/email, điều hướng tới trang Hồ sơ tài khoản (`/account`) và Đăng xuất

### Phase 3 — Giao diện Đăng nhập & Đăng ký ([chi tiết](./phase-3.md))
- [x] Xây dựng bộ Zod v4 schemas tập trung tại `src/schemas/auth.schema.ts` (`loginSchema`, `forgotPasswordSchema`, `registerSchema`, `updateProfileSchema`, `changePasswordSchema`) khớp 100% quy tắc Backend
- [x] Tạo các component & helper phụ trợ dùng chung theo chuẩn `1 component / file` (`rfce`) và semantic tokens (`src/pages/auth/components/auth-form-header.tsx`, `src/lib/apply-server-form-errors.ts`, `src/hooks/auth/use-login-form.ts`, `src/hooks/auth/use-register-form.ts`)
- [x] Hoàn thiện trang Đăng nhập (`src/pages/auth/login.tsx`): form `email`/`password`, ánh xạ lỗi `401`/`403`/`422`/`429`, nạp cache `authKeys.me()` và điều hướng mặc định về trang chủ `/`
- [x] Hoàn thiện trang Đăng ký (`src/pages/auth/register.tsx`): form `name`, `email`, `password`, `confirmPassword` (loại bỏ trước khi gửi API), sau khi tạo tài khoản thành công thông báo và điều hướng sang `/auth/login`

### Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu ([chi tiết](./phase-4.md))
- [x] Tạo trang Hồ sơ tài khoản (`src/pages/account/account.tsx`) bố cục `PageContainer` 2 tab (`Tài khoản` / `Bảo mật`) + `ProCard` nhất quán với `SettingsPage` và `DESIGN.md`
- [x] Tạo khối Ảnh đại diện & Tài khoản liên kết (`account-profile-photo-card.tsx`, `account-connected-accounts-card.tsx` — khung UI sẵn sàng, hành động tạm hiển thị thông báo đang phát triển)
- [x] Tạo `src/pages/account/components/account-personal-info-card.tsx` & `src/hooks/account/use-update-profile-form.ts` hiển thị read-only `email` và cập nhật `name`, `gender` (`Select allowClear` kèm SVG icon), `phone`, `description` (tối đa 500 ký tự) qua `PATCH /auth/me` (gửi `null` khi xóa các trường nullable, dùng `useForm({ values })`)
- [x] Tạo `src/pages/account/components/account-change-password-card.tsx` & `src/hooks/account/use-change-password-form.ts` gọi `PATCH /auth/change-password`, ánh xạ lỗi `400 invalid_current_password` & `password_unchanged`, tự dọn phiên và điều hướng về `/auth/login` khi đổi mật khẩu thành công
- [x] Tạo `src/pages/account/components/account-session-security-card.tsx` kèm minh họa SVG đồng bộ theme (`public/image/session-security.svg`) và component xác nhận dùng chung `ConfirmModal` (`src/components/feedback/confirm-modal.tsx`) gọi `POST /auth/logout-all`

### Phase 5 — Kiểm chứng End-to-End, Đồng bộ Theme/Responsive & Hardening FE ([chi tiết](./phase-5.md))
- [x] Kiểm thử tích hợp các luồng chính với Backend `nest-base` (Đăng ký, Đăng nhập luôn về `/`, `GET/PATCH /auth/me`, Đổi mật khẩu, Đăng xuất 1 thiết bị & Đăng xuất mọi thiết bị kèm `tokenVersion` + `replacedByTokenId`)
- [ ] Kiểm thử đầy đủ các kịch bản biên còn lại: nhiều request song song gặp `401`, tài khoản bị vô hiệu hóa (`403 user_deactivated`), lỗi `422` khi production ẩn `details` và `429` rate limit
- [x] Kiểm tra giao diện Light / Dark / System mode, đổi màu `colorPrimary` (gồm SVG minh họa, hover nút danger và `ConfirmModal`)
- [x] Kiểm chứng chất lượng mã nguồn: `yarn lint` (`0 warnings, 0 errors`), `yarn build` (`tsc -b && vite build`) và đối chiếu toàn bộ checklist rules trong `AGENTS.md`

---

## 3. Kiến trúc State & Quy chuẩn bắt buộc

Tuân thủ nghiêm ngặt [AGENTS.md](../../AGENTS.md) và bộ rule chuyên biệt:

| Tầng State | Công cụ bắt buộc | Vai trò trong Module Auth | Tài liệu quy tắc |
| :--- | :--- | :--- | :--- |
| **Server State** | **TanStack Query v5** | Quản lý `GET /auth/me` (`authKeys.me()`) và toàn bộ mutations (`login`, `register`, `updateProfile`, `changePassword`, `logout`, `logoutAll`). **Cấm copy `UserProfile` sang Redux.** | [tanstack-query.md](../../.agents/rules/tanstack-query.md) |
| **Global Client State** | **Redux Toolkit** | Chỉ giữ trạng thái phiên 4 bước (`checking`, `authenticated`, `unauthenticated`, `error`) và lỗi bootstrap tối thiểu để đồng bộ UI/Guard toàn cục; reducer thuần khiết. | [redux.md](../../.agents/rules/redux.md) |
| **Form & Validation** | **React Hook Form + Zod v4** | Toàn bộ form state & validate client; dùng `z.email()`, không dùng `.default()`, tích hợp Ant Design qua `<Controller>` + `<Form component={false}>`, cấm dùng `Form.useForm()`. | [react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md) |
| **Token Storage & Sync** | **RAM (`auth-token.ts`) + `BroadcastChannel` (`auth-sync.ts`)** | `accessToken` lưu thuần trong bộ nhớ RAM (không dùng `localStorage`); `refreshToken` nằm trong `HttpOnly Cookie` phía BE; đồng bộ đa tab qua `BroadcastChannel` + `navigator.locks`. | [AGENTS.md](../../AGENTS.md) |
| **Styling & UI** | **Semantic Tokens + AntD v6** | Chỉ dùng semantic classes (`bg-surface`, `text-heading`, `border-default`, `bg-primary`...), cấm `dark:bg-*` hay màu palette thô; toast/modal gọi qua `App.useApp()`. | [theming.md](../../.agents/rules/theming.md) · [DESIGN.md](../../DESIGN.md) |

---

## 4. Đầu mục API kết nối Backend (`/api/v1/auth`)

**Base URL:** `${ENV.API_BASE_URL}` (mặc định `/api/v1` qua Vite dev proxy `VITE_API_PROXY_TARGET=http://localhost:3000`; bật `withCredentials: true` và header `X-Requested-With: XMLHttpRequest`)

| Nhóm | Method | Endpoint | Auth | Payload gửi đi | Dữ liệu trả về (`data`) | Hành động FE sau khi thành công |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| Đăng ký | `POST` | `/auth/register` | Public | `RegisterPayload` | `UserProfile` (`201`) | Thông báo thành công và điều hướng sang `/auth/login` (BE không đặt cookie) |
| Đăng nhập | `POST` | `/auth/login` | Public | `LoginPayload` | `LoginResponseData` (`200`, kèm `Set-Cookie` HttpOnly) | Lưu `accessToken` vào RAM, `setQueryData(authKeys.me(), data.user)`, broadcast đa tab, chuyển thẳng về `/` |
| Hồ sơ | `GET` | `/auth/me` | Bearer | — | `UserProfile` (`200`) | Nạp thông tin người dùng, `roles`, `permissions` vào TanStack Query cache |
| Hồ sơ | `PATCH` | `/auth/me` | Bearer | `UpdateProfilePayload` | `UserProfile` (`200`) | Cập nhật cache `authKeys.me()`, thông báo thành công qua `App.useApp()` |
| Bảo mật | `PATCH` | `/auth/change-password` | Bearer | `ChangePasswordPayload` | Rỗng (`204`, kèm `Clear-Cookie`) | Xóa `accessToken` RAM, `queryClient.clear()`, broadcast đa tab, chuyển về `/auth/login` |
| Phiên | `POST` | `/auth/refresh` | Cookie + CSRF | Rỗng | `AccessTokenResponseData` (`200`, xoay vòng `Set-Cookie`) | Lưu `accessToken` mới vào RAM, broadcast đa tab, phát lại các request đang chờ trong hàng đợi interceptor |
| Phiên | `POST` | `/auth/logout` | Cookie + CSRF | Rỗng | Rỗng (`204`, kèm `Clear-Cookie`) | Xóa `accessToken` RAM, `queryClient.clear()`, broadcast đa tab, chuyển về `/auth/login` |
| Phiên | `POST` | `/auth/logout-all` | Bearer | — | Rỗng (`204`, kèm `Clear-Cookie`) | Xóa `accessToken` RAM (khi thành công), `queryClient.clear()`, broadcast đa tab, chuyển về `/auth/login` |

> **Lưu ý quan trọng khi gửi payload lên `nest-base`:**
> - BE bật `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`: **không bao giờ gửi các field chỉ dùng ở UI** (`confirmPassword`, `confirmNewPassword`).
> - Các trường nullable (`gender`, `phone`, `description`): khi người dùng bỏ trống ở form đăng ký thì bỏ khỏi payload (`undefined`); khi người dùng xóa trắng ở form cập nhật hồ sơ thì gửi tường minh `null` — **không gửi chuỗi rỗng `""`** cho `gender` hay `phone` (sẽ bị BE từ chối `422`).
> - Không chạy song song nhiều request `POST /auth/refresh` cùng lúc để tránh kích hoạt **Reuse Detection** của BE (làm thu hồi toàn bộ phiên).

---

## 5. Mô hình dữ liệu & Bảng ánh xạ Mã lỗi

### 5.1 Hợp đồng dữ liệu (`UserProfile` & Wrapper)
- **Success wrapper (`200` / `201`):** `{ success: true, message: string, data: TData }` (endpoint `204` trả body rỗng).
- **Error wrapper (`4xx` / `5xx`):** `{ success: false, statusCode: number, errorCode: string, message: string | string[], details?: Record<string, string[]>, timestamp?: string }` (`details` chỉ xuất hiện khi BE không chạy `production`).
- **`UserProfile`:** `id`, `email`, `name`, `description` (`string | null`), `gender` (`'male' | 'female' | 'other' | null`), `phone` (`string | null`), `isActive`, `roles: string[]`, `permissions: string[]`, `createdAt`, `updatedAt`.

### 5.2 Ánh xạ `errorCode` từ Backend → Xử lý UI trên Frontend

| HTTP | `errorCode` | Xử lý UI chuẩn trên FE |
| :---: | :--- | :--- |
| `400` | `invalid_current_password` | Gắn lỗi vào trường `currentPassword` bằng `setError('currentPassword', { type: 'server', message })` |
| `400` | `password_unchanged` | Gắn lỗi vào trường `newPassword` bằng `setError('newPassword', { type: 'server', message })` |
| `401` | `invalid_credentials` | Gắn lỗi server vào `email`/`password` qua `applyServerFormErrors` và hiển thị toast lỗi qua `App.useApp()` |
| `401` | `unauthorized` | Interceptor kích hoạt single-flight `POST /auth/refresh`; nếu thất bại thì dọn phiên và chuyển về `/auth/login` |
| `401` | `invalid_refresh_token` | Dọn token + `queryClient.clear()`, hiển thị thông báo phiên hết hạn và chuyển về `/auth/login` |
| `403` | `csrf_validation_failed` | Hiển thị thông báo yêu cầu bị từ chối vì lý do bảo mật (không tự xóa phiên) |
| `403` | `user_deactivated` | Thông báo tài khoản bị vô hiệu hóa; nếu đang trong phiên đăng nhập thì dọn phiên và về `/auth/login` |
| `409` | `user_already_exists` | Gắn lỗi vào trường `email` trên form đăng ký bằng `setError('email', { type: 'server', message })` + toast lỗi |
| `422` | `request_payload_validation_error` | Nếu có `details`, map từng field vào `setError(field, ...)` và hiển thị toast lỗi tổng quát từ `message` của BE |
| `429` | `too_many_requests` | Hiển thị thông báo thao tác quá nhanh, vui lòng thử lại sau ít phút |

---

## 6. Tài liệu liên quan

- [AGENTS.md](../../AGENTS.md) — Bộ quy tắc coding bắt buộc của dự án FE
- [DESIGN.md](../../DESIGN.md) — Đặc tả hệ thống thiết kế Modern Enterprise SaaS
- [Phase 1 — HTTP Client, Token Storage & Auth Service](./phase-1.md)
- [Phase 2 — Quản lý Phiên, Route Guards & Header User Menu](./phase-2.md)
- [Phase 3 — Giao diện Đăng nhập & Đăng ký](./phase-3.md)
- [Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu](./phase-4.md)
- [Phase 5 — Kiểm chứng End-to-End, Theme/Responsive & Hardening FE](./phase-5.md)
- [Danh sách sửa lỗi luồng Access/Refresh Token & Lộ trình HttpOnly Cookie (FE & BE)](./token-flow-fixes.md)
- [Tài liệu Tổng quan & Kế hoạch Triển khai Google OAuth 2.0 / OIDC](./google/overview.md)
- [Tài liệu Tổng quan & Kế hoạch Triển khai GitHub OAuth 2.0](./github/overview.md)
