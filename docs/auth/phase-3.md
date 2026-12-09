# Phase 3 — Giao diện Đăng nhập & Đăng ký (`React Hook Form` + `Zod v4` + `Ant Design`)

- **Trạng thái:** `[x]` Đã hoàn thành
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)

---

## 1. Mục tiêu

Xây dựng bộ Zod v4 schema chuẩn khớp Backend và hoàn thiện 2 trang xác thực chính **Đăng nhập (`/auth/login`)** và **Đăng ký (`/auth/register`)** bên trong `AuthLayout`, tuân thủ tuyệt đối hệ thống thiết kế `DESIGN.md` và quy tắc `React Hook Form + Zod v4 + Ant Design`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md):
  - Tập trung Zod v4 schemas tại `src/schemas/auth.schema.ts`; dùng `z.email()`, **không dùng `.default()`** trong schema, khai báo đầy đủ `defaultValues` khi gọi `useForm`.
  - Suy diễn type bằng `z.infer<typeof ...>`, không viết interface form trùng lặp.
  - Bọc `<form noValidate onSubmit={handleSubmit(...)}>` ngoài `<Form component={false} layout="vertical" size="large">`, gắn mọi input Ant Design qua `<Controller>`.
  - Tuyệt đối không dùng `Form.useForm()`.
- Tuân thủ [DESIGN.md](../../DESIGN.md) & [theming.md](../../.agents/rules/theming.md):
  - Container form rộng tối đa `max-w-md w-full` căn giữa bên cột phải của `AuthLayout`.
  - Hiển thị `BrandLogo` + tiêu đề (`text-2xl font-semibold text-heading`) + mô tả ngắn (`text-sm text-foreground-muted`).
  - Dùng **Filled** icons (`MailFilled`, `LockFilled`, `UserOutlined`/`PhoneFilled`...) cho prefix/CTA ưu tiên theo mục 4.2 của `DESIGN.md`.
  - Chỉ dùng semantic tokens, cấm `bg-white`, `text-slate-*`, `dark:*`.
- **Tương thích tuyệt đối với `ValidationPipe({ forbidNonWhitelisted: true })` của BE:**
  - Không gửi `confirmPassword` lên `POST /auth/register`.
  - Không gửi chuỗi rỗng `""` cho các trường tùy chọn `gender`, `phone`, `description` (chuẩn hóa về `undefined` trước khi gọi `registerAccount`).

---

## 3. Checklist đầu việc chi tiết

### 3.1. Bộ Zod v4 Schema dùng chung (`src/schemas/auth.schema.ts`)
- [x] **Viết helper kiểm tra giới hạn UTF-8 bytes cho mật khẩu**
  - *Đã làm:* Dùng `TextEncoder` kiểm tra `<= AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES` (`72` bytes UTF-8).
- [x] **Định nghĩa `loginSchema`, `forgotPasswordSchema` & inferred types**
  - *Đã làm:* `email` (`trim().min(1).max(255).pipe(z.email())`), `password` (`min(1).max(72)`).
- [x] **Định nghĩa `registerSchema` & `RegisterFormValues`**
  - *Đã làm:* Form đăng ký gọn gồm `name`, `email`, `password` (đủ chuẩn độ mạnh & giới hạn 72 bytes UTF-8), `confirmPassword` (kiểm tra khớp `password`). Các thông tin bổ sung (`gender`, `phone`, `description`) được cập nhật trong trang Hồ sơ `/account`.
- [x] **Định nghĩa sẵn `updateProfileSchema` & `changePasswordSchema`**
  - *Đã làm:* Đầy đủ quy tắc cho `updateProfileSchema` (`name`, `gender`, `phone`, `description` tối đa `500` ký tự) và `changePasswordSchema` (`currentPassword`, `newPassword` khác mật khẩu cũ, `confirmNewPassword` khớp `newPassword`).

### 3.2. Thành phần giao diện & Hook Auth tái sử dụng (1 component / file)
- [x] **Tạo `src/pages/auth/components/auth-form-header.tsx`**
  - *Đã làm:* Hiển thị `BrandLogo` + tên ứng dụng + tiêu đề + mô tả phụ dùng chung cho `LoginPage`, `RegisterPage` và `ForgotPasswordPage`.
- [x] **Tạo helper ánh xạ lỗi server `src/lib/apply-server-form-errors.ts`**
  - *Đã làm:* Map `errorCodeFieldMap` (như `invalid_credentials`, `user_already_exists`, `invalid_current_password`, `password_unchanged`) và lỗi `422 details` vào `setError(field, { type: 'server', message })`, đồng thời trả `message` từ BE để hiển thị toast qua `App.useApp()`.
- [x] **Tách custom form hooks & nút social**
  - *Đã làm:* `src/hooks/auth/use-login-form.ts`, `src/hooks/auth/use-register-form.ts` cùng `GoogleAuthButton`, `GithubAuthButton`, `SocialAuthButton`.

### 3.3. Trang Đăng nhập (`src/pages/auth/login.tsx`)
- [x] **Hoàn thiện giao diện & logic form Đăng nhập**
  - *Đã làm:*
    - Tích hợp `useDocumentTitle(ROUTE_TITLES.LOGIN)` và `useLoginForm()`.
    - Gắn `<Controller>` cho `email`, `password`, link Quên mật khẩu & Đăng ký, nút submit khóa double-submit theo `isSubmitting`.
    - Khi đăng nhập thành công: lưu token, nạp `authKeys.me()`, dispatch `sessionEstablished()`, hiện toast từ BE và điều hướng mặc định thẳng về trang chủ `ROUTES.HOME` (`/`).
    - Khi lỗi (`401 invalid_credentials`, `403`, `422`, `429`): ánh xạ trực tiếp lên field tương ứng, tự xóa lỗi server trên field còn lại khi người dùng sửa input và hiện toast lỗi.

### 3.4. Trang Đăng ký (`src/pages/auth/register.tsx`)
- [x] **Hoàn thiện giao diện & logic form Đăng ký**
  - *Đã làm:*
    - Tích hợp `useDocumentTitle(ROUTE_TITLES.REGISTER)` và `useRegisterForm()`.
    - Loại bỏ `confirmPassword` trước khi gửi `{ name, email, password }` lên `POST /auth/register`.
    - Khi đăng ký thành công (`201`): hiển thị toast thành công từ BE và điều hướng sang `/auth/login` để người dùng đăng nhập.
    - Khi lỗi (`409 user_already_exists`, `422`, `429`): ánh xạ `user_already_exists` trực tiếp lên trường `email` và hiển thị toast lỗi.

---

## 4. Danh sách file thực tế đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/schemas/auth.schema.ts` | Zod v4 schemas & inferred types cho `login`, `forgotPassword`, `register`, `updateProfile`, `changePassword` |
| Mới | `src/lib/apply-server-form-errors.ts` | Helper ánh xạ lỗi BE (`errorCode` & `details`) vào `react-hook-form` |
| Mới | `src/hooks/auth/use-login-form.ts` | Hook quản lý form và luồng submit đăng nhập |
| Mới | `src/hooks/auth/use-register-form.ts` | Hook quản lý form và luồng submit đăng ký |
| Mới | `src/pages/auth/components/auth-form-header.tsx` | Header dùng chung cho các trang Auth (`BrandLogo` + tiêu đề) |
| Mới | `src/components/auth/social-auth-button.tsx`, `google-auth-button.tsx`, `github-auth-button.tsx` | Nút đăng nhập/đăng ký social (UI sẵn sàng, thông báo đang phát triển) |
| Sửa | `src/pages/auth/login.tsx` | Hoàn thiện trang Đăng nhập tích hợp `POST /auth/login` |
| Sửa | `src/pages/auth/register.tsx` | Hoàn thiện trang Đăng ký tích hợp `POST /auth/register` |

---

## 5. Kết quả kiểm chứng

- [x] Đăng ký tài khoản mới tạo user thành công (`201`), không gửi `confirmPassword`, thông báo và điều hướng sang `/auth/login`.
- [x] Đăng ký bằng email đã tồn tại hiển thị lỗi ngay dưới ô Email (`409 user_already_exists`).
- [x] Đăng nhập đúng thông tin chuyển thẳng về `/`; sai thông tin hiển thị lỗi đúng trường và toast rõ ràng (`401`).
- [x] Hiển thị đồng bộ trên Light/Dark mode và khi đổi `colorPrimary`.
- [x] `yarn lint` và `yarn build` đạt `0 warnings, 0 errors`.
