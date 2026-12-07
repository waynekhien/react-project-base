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
- [ ] [Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Header User Menu](./phase-2.md)
- [ ] [Phase 3 — Giao diện Đăng nhập & Đăng ký (`React Hook Form` + `Zod v4` + `Ant Design`)](./phase-3.md)
- [ ] [Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu](./phase-4.md)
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

### Phase 2 — Quản lý Phiên đăng nhập, Route Guards & Header User Menu ([chi tiết](./phase-2.md))
- [ ] Tạo `src/store/slices/auth.slice.ts` lưu cờ trạng thái phiên tối thiểu (không nhân bản `UserProfile` vào Redux) và đăng ký vào `src/store/index.ts`
- [ ] Đồng bộ sự kiện hết phiên / thu hồi token từ `http-client` về Redux, `auth-token` và `queryClient.clear()`
- [ ] Tạo custom hook dùng chung `src/hooks/use-auth.ts` gom trạng thái phiên, `GET /auth/me`, đăng xuất 1 thiết bị và đăng xuất mọi thiết bị
- [ ] Xây dựng `ProtectedRoute` (`src/components/protected-route.tsx`) và `GuestRoute` (`src/components/guest-route.tsx`), cập nhật định tuyến trong `src/app.tsx` và `src/constants/routes.constant.ts`
- [ ] Tích hợp User Dropdown Menu trên header `MainLayout` (`src/components/header-user-menu.tsx`): xem tên/email, điều hướng tới trang Hồ sơ tài khoản, Đăng xuất & Đăng xuất mọi thiết bị

### Phase 3 — Giao diện Đăng nhập & Đăng ký ([chi tiết](./phase-3.md))
- [ ] Xây dựng bộ Zod v4 schemas tập trung tại `src/schemas/auth.schema.ts` (`loginSchema`, `registerSchema`, `updateProfileSchema`, `changePasswordSchema`) khớp 100% quy tắc Backend
- [ ] Tạo các component phụ trợ dùng chung cho trang Auth theo chuẩn `1 component / file` (`rfce`) và semantic tokens (`DESIGN.md`)
- [ ] Hoàn thiện trang Đăng nhập (`src/pages/auth/login.tsx`): form `email`/`password`, ánh xạ lỗi `401`/`403`/`422`/`429`, nạp cache `authKeys.me()` và redirect về trang trước đó hoặc `/`
- [ ] Hoàn thiện trang Đăng ký (`src/pages/auth/register.tsx`): form `email`, `name`, `password`, `confirmPassword` (loại bỏ trước khi gửi API) và các trường tùy chọn `gender`, `phone`, `description` (chuẩn hóa không gửi chuỗi rỗng `""`)

### Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu ([chi tiết](./phase-4.md))
- [ ] Tạo trang Hồ sơ tài khoản (`src/pages/account/account.tsx`) theo bố cục `PageContainer` + `ProCard` nhất quán với `SettingsPage` và `DESIGN.md`
- [ ] Tạo `src/pages/account/components/account-summary-card.tsx` hiển thị read-only `email`, trạng thái `isActive`, `roles` (`<Tag>`), `createdAt` và `updatedAt`
- [ ] Tạo `src/pages/account/components/profile-form.tsx` cập nhật `name`, `gender` (`Select allowClear`), `phone`, `description` qua `PATCH /auth/me` (hỗ trợ gửi `null` để xóa các trường nullable, dùng `useForm({ values })`)
- [ ] Tạo `src/pages/account/components/change-password-form.tsx` gọi `PATCH /auth/change-password`, ánh xạ lỗi `400 invalid_current_password` & `password_unchanged`, tự dọn phiên và điều hướng về `/auth/login` khi đổi mật khẩu thành công
- [ ] Tạo `src/pages/account/components/session-security-card.tsx` hỗ trợ "Đăng xuất khỏi tất cả thiết bị" (`POST /auth/logout-all`) có xác nhận qua `modal.confirm` từ `App.useApp()`

### Phase 5 — Kiểm chứng End-to-End, Đồng bộ Theme/Responsive & Hardening FE ([chi tiết](./phase-5.md))
- [ ] Kiểm thử tích hợp đầy đủ với Backend `nest-base` (Đăng ký, Đăng nhập, `GET/PATCH /auth/me`, xóa trường nullable về `null`, Đổi mật khẩu, Đăng xuất & Đăng xuất mọi thiết bị)
- [ ] Kiểm thử kịch bản biên: nhiều request song song gặp `401` chỉ phát duy nhất 1 `POST /auth/refresh`, tài khoản bị vô hiệu hóa (`403 user_deactivated`), lỗi `422` (có/không có `details`) và `429` rate limit
- [ ] Kiểm tra giao diện Light / Dark / System mode, đổi màu `colorPrimary`, responsive Mobile/Tablet/Desktop và accessibility
- [ ] Kiểm chứng chất lượng mã nguồn: `yarn lint` (`0 warnings, 0 errors`), `yarn build` (`tsc -b && vite build`) và đối chiếu toàn bộ checklist rules trong `AGENTS.md`

---

## 3. Kiến trúc State & Quy chuẩn bắt buộc

Tuân thủ nghiêm ngặt [AGENTS.md](../../AGENTS.md) và bộ rule chuyên biệt:

| Tầng State | Công cụ bắt buộc | Vai trò trong Module Auth | Tài liệu quy tắc |
| :--- | :--- | :--- | :--- |
| **Server State** | **TanStack Query v5** | Quản lý `GET /auth/me` (`authKeys.me()`) và toàn bộ mutations (`login`, `register`, `updateProfile`, `changePassword`, `logout`, `logoutAll`). **Cấm copy `UserProfile` sang Redux.** | [tanstack-query.md](../../.agents/rules/tanstack-query.md) |
| **Global Client State** | **Redux Toolkit** | Chỉ giữ cờ trạng thái phiên tối thiểu (ví dụ `isAuthenticated`) để đồng bộ UI/Guard toàn cục; reducer thuần khiết, không đọc/ghi `localStorage` trực tiếp trong reducer. | [redux.md](../../.agents/rules/redux.md) |
| **Form & Validation** | **React Hook Form + Zod v4** | Toàn bộ form state & validate client; dùng `z.email()`, không dùng `.default()`, tích hợp Ant Design qua `<Controller>` + `<Form component={false}>`, cấm dùng `Form.useForm()`. | [react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md) |
| **Token Storage** | **Module thuần (`auth-token.ts`)** | Đọc/ghi/xóa `accessToken` và `refreshToken` tập trung, tách biệt khỏi React component và Redux reducer. | [AGENTS.md](../../AGENTS.md) |
| **Styling & UI** | **Semantic Tokens + AntD v6** | Chỉ dùng semantic classes (`bg-surface`, `text-heading`, `border-default`, `bg-primary`...), cấm `dark:bg-*` hay màu palette thô; toast/modal gọi qua `App.useApp()`. | [theming.md](../../.agents/rules/theming.md) · [DESIGN.md](../../DESIGN.md) |

---

## 4. Đầu mục API kết nối Backend (`/api/v1/auth`)

**Base URL:** `${ENV.API_BASE_URL}` (mặc định `http://localhost:3000/api/v1`)

| Nhóm | Method | Endpoint | Auth | Payload gửi đi | Dữ liệu trả về (`data`) | Hành động FE sau khi thành công |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| Đăng ký | `POST` | `/auth/register` | Public | `RegisterPayload` | `LoginResponseData` (`201`) | Lưu cặp token, `setQueryData(authKeys.me(), data.user)`, chuyển về `/` |
| Đăng nhập | `POST` | `/auth/login` | Public | `LoginPayload` | `LoginResponseData` (`200`) | Lưu cặp token, `setQueryData(authKeys.me(), data.user)`, chuyển về trang đích hoặc `/` |
| Hồ sơ | `GET` | `/auth/me` | Bearer | — | `UserProfile` (`200`) | Nạp thông tin người dùng, `roles`, `permissions` vào TanStack Query cache |
| Hồ sơ | `PATCH` | `/auth/me` | Bearer | `UpdateProfilePayload` | `UserProfile` (`200`) | Cập nhật cache `authKeys.me()`, thông báo thành công qua `App.useApp()` |
| Bảo mật | `PATCH` | `/auth/change-password` | Bearer | `ChangePasswordPayload` | Rỗng (`204`) | Xóa token cục bộ, `queryClient.clear()`, chuyển về `/auth/login` |
| Phiên | `POST` | `/auth/refresh` | Body token | `{ refreshToken }` | `AuthTokenPair` (`200`) | Lưu cặp token mới, phát lại các request đang chờ trong hàng đợi interceptor |
| Phiên | `POST` | `/auth/logout` | Bearer + Body | `{ refreshToken }` | Rỗng (`204`) | Xóa token cục bộ, `queryClient.clear()`, chuyển về `/auth/login` |
| Phiên | `POST` | `/auth/logout-all` | Bearer | — | Rỗng (`204`) | Xóa token cục bộ, `queryClient.clear()`, chuyển về `/auth/login` |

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
| `401` | `invalid_credentials` | Gắn lỗi chung `setError('root', ...)` và hiển thị `<Alert type="error" />` trên form đăng nhập |
| `401` | `unauthorized` | Interceptor kích hoạt single-flight `POST /auth/refresh`; nếu thất bại thì dọn phiên và chuyển về `/auth/login` |
| `401` | `invalid_refresh_token` | Dọn token + `queryClient.clear()`, hiển thị thông báo phiên hết hạn và chuyển về `/auth/login` |
| `403` | `user_deactivated` | Thông báo tài khoản bị vô hiệu hóa; nếu đang trong phiên đăng nhập thì dọn phiên và về `/auth/login` |
| `409` | `user_already_exists` | Gắn lỗi vào trường `email` trên form đăng ký bằng `setError('email', { type: 'server', message })` |
| `422` | `request_payload_validation_error` | Nếu có `details`, map từng field vào `setError(field, ...)`; nếu không có `details` (production), hiển thị `<Alert type="error" />` tổng quát |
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
