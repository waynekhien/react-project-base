# Phase 3 — Giao diện Đăng nhập & Đăng ký (`React Hook Form` + `Zod v4` + `Ant Design`)

- **Trạng thái:** `[ ]` Chưa thực hiện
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
- [ ] **Viết helper kiểm tra giới hạn UTF-8 bytes cho mật khẩu**
  - *Cần làm:* Dùng `new TextEncoder().encode(value).length <= AUTH_FIELD_LIMITS.PASSWORD_MAX_BYTES` (khớp quy tắc bcrypt 72 bytes UTF-8 của `nest-base`).
- [ ] **Định nghĩa `loginSchema` & `LoginFormValues`**
  - *Trường:* `email` (`trim().min(1).max(255).pipe(z.email())`), `password` (`min(1).max(72)`).
- [ ] **Định nghĩa `registerSchema` & `RegisterFormValues`**
  - *Trường bắt buộc:* `email`, `name` (`trim().min(1).max(100)`), `password` (`min(8)`, tối đa `72` bytes UTF-8, khớp `AUTH_PATTERNS.PASSWORD_STRENGTH`), `confirmPassword` (khớp `password` qua `.refine(..., { path: ['confirmPassword'] })`).
  - *Trường tùy chọn:*
    - `gender`: `z.enum([USER_GENDER.MALE, USER_GENDER.FEMALE, USER_GENDER.OTHER]).nullable()`
    - `phone`: `z.string().trim().max(20)` + kiểm tra nếu không rỗng phải khớp `AUTH_PATTERNS.PHONE`
    - `description`: `z.string().trim()`
- [ ] **Định nghĩa sẵn `updateProfileSchema` & `changePasswordSchema`** (chuẩn bị dùng chung cho Phase 4)
  - *Cần làm:*
    - `updateProfileSchema`: `name` (bắt buộc, `trim().min(1).max(100)`), `gender` (enum | `null`), `phone` (optional/rỗng hoặc khớp regex tối đa 20 ký tự), `description` (`string`).
    - `changePasswordSchema`: `currentPassword` (`min(1).max(72)`), `newPassword` (đủ chuẩn độ mạnh + `.refine` khác `currentPassword`), `confirmNewPassword` (khớp `newPassword`).

### 3.2. Thành phần giao diện Auth tái sử dụng (1 component / file)
- [ ] **Tạo `src/pages/auth/components/auth-form-header.tsx`**
  - *Cần làm:* Component hiển thị `BrandLogo` + tên ứng dụng (`ENV.APP_NAME`) + tiêu đề (`title`) + mô tả phụ (`subtitle`) dùng chung cho `LoginPage`, `RegisterPage` (và `ForgotPasswordPage`).
- [ ] **Tạo `src/pages/auth/components/auth-error-alert.tsx`**
  - *Cần làm:* Hiển thị `<Alert type="error" showIcon />` khi có lỗi tổng quát `errors.root?.message` (ẩn gọn khi không có lỗi).
- [ ] **Tạo helper áp dụng lỗi `422` từ server vào `react-hook-form` (`src/lib/apply-server-form-errors.ts`)**
  - *Cần làm:* Nhận `error: unknown`, `setError`, và danh sách field hợp lệ của form:
    - Nếu là `422 request_payload_validation_error` có `details`: tự động map từng key hợp lệ vào `setError(field, { type: 'server', message })`.
    - Nếu là lỗi nghiệp vụ gắn với field cụ thể (như `409 user_already_exists` → `email`) hoặc lỗi chung (`401 invalid_credentials`, `403 user_deactivated`, `429 too_many_requests`): gán đúng trường hoặc `root`.
  - *Tác dụng:* Tái sử dụng ở cả 4 form (`login`, `register`, `profile`, `change-password`), đảm bảo xử lý nhất quán cả ở dev (có `details`) lẫn production (ẩn `details`).

### 3.3. Trang Đăng nhập (`src/pages/auth/login.tsx`)
- [ ] **Hoàn thiện giao diện & logic form Đăng nhập**
  - *Cần làm:*
    - Giữ `useDocumentTitle(ROUTE_TITLES.LOGIN)`.
    - Form gồm: `email` (`autoComplete="email"`), `password` (`<Input.Password autoComplete="current-password" />`), link "Quên mật khẩu?" → `ROUTES.FORGOT_PASSWORD`, nút submit "Đăng nhập" (`type="primary" htmlType="submit" block loading={isPending} disabled={isPending}`).
    - Footer link "Chưa có tài khoản? Đăng ký ngay" → `ROUTES.REGISTER`.
    - Khi submit: gọi `loginMutation.mutate(values, { onSuccess, onError })`:
      - `onSuccess`: dispatch `sessionEstablished()`, hiện `message.success(...)` qua `App.useApp()`, điều hướng tới `from` (đọc an toàn từ `location.state` bằng type guard, không ép kiểu `as any`) hoặc `ROUTES.HOME`.
      - `onError`: gọi `applyServerFormErrors(...)` hiển thị thông báo rõ ràng (`invalid_credentials`, `user_deactivated`, `too_many_requests`, `422`).

### 3.4. Trang Đăng ký (`src/pages/auth/register.tsx`)
- [ ] **Hoàn thiện giao diện & logic form Đăng ký**
  - *Cần làm:*
    - Giữ `useDocumentTitle(ROUTE_TITLES.REGISTER)`.
    - Bố cục gọn, dễ quét trên 1 cột hoặc lưới 2 cột cho cặp `gender` + `phone` trên màn hình `sm:` trở lên:
      - Nhóm bắt buộc: `name` (`autoComplete="name"`), `email` (`autoComplete="email"`), `password` (`autoComplete="new-password"`, kèm dòng gợi ý yêu cầu độ mạnh mật khẩu), `confirmPassword` (`autoComplete="new-password"`).
      - Nhóm thông tin bổ sung (tùy chọn): `gender` (`<Select allowClear options={USER_GENDER_OPTIONS} />`), `phone` (`autoComplete="tel"`), `description` (`<Input.TextArea rows={2} />`).
    - Chuẩn hóa payload trước khi gọi `registerMutation.mutate`:
      - Loại bỏ `confirmPassword`.
      - Chuyển `phone` / `description` rỗng thành `undefined` (chỉ gửi khi có nội dung); giữ `gender` là giá trị enum hoặc `undefined` nếu chưa chọn.
    - `onSuccess`: dispatch `sessionEstablished()`, hiện toast chào mừng qua `App.useApp()`, điều hướng thẳng về `ROUTES.HOME` (do BE trả sẵn cặp token và `user`).
    - `onError`: ánh xạ `409 user_already_exists` trực tiếp lên trường `email`, các lỗi khác qua `applyServerFormErrors(...)`.
    - Footer link "Đã có tài khoản? Đăng nhập" → `ROUTES.LOGIN`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/schemas/auth.schema.ts` | Zod v4 schemas & inferred types cho `login`, `register`, `updateProfile`, `changePassword` |
| Mới | `src/lib/apply-server-form-errors.ts` | Helper ánh xạ lỗi BE (`errorCode` & `details`) vào `react-hook-form` |
| Mới | `src/pages/auth/components/auth-form-header.tsx` | Header dùng chung cho các trang Auth (`BrandLogo` + tiêu đề) |
| Mới | `src/pages/auth/components/auth-error-alert.tsx` | Alert hiển thị lỗi tổng quát của form Auth |
| Sửa | `src/pages/auth/login.tsx` | Hoàn thiện trang Đăng nhập tích hợp `POST /auth/login` |
| Sửa | `src/pages/auth/register.tsx` | Hoàn thiện trang Đăng ký tích hợp `POST /auth/register` (gồm `gender`, `phone`, `description`) |

---

## 5. Tiêu chí kiểm chứng (Acceptance Criteria)

- [ ] Đăng ký tài khoản mới (cả khi bỏ trống lẫn khi điền đầy đủ `gender`, `phone`, `description`) tạo user thành công (`201`) và tự đăng nhập vào `/`.
- [ ] Đăng ký bằng email đã tồn tại hiển thị lỗi ngay dưới ô Email (`409 user_already_exists`).
- [ ] Đăng ký không gửi `confirmPassword` hay `phone: ""` / `gender: ""` trong Network payload.
- [ ] Đăng nhập đúng thông tin chuyển về trang trước đó (`state.from`) hoặc `/`; sai thông tin hiển thị `<Alert>` rõ ràng (`401`); tài khoản bị khóa hiển thị lỗi vô hiệu hóa (`403`).
- [ ] Hiển thị tốt trên cả Light/Dark mode, khi đổi `colorPrimary`, và trên màn hình Mobile (`< 768px`) lẫn Desktop.
- [ ] `yarn lint` và `yarn build` đạt `0 warnings, 0 errors`.
