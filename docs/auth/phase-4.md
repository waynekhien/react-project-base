# Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)

---

## 1. Mục tiêu

Xây dựng trang quản lý tài khoản cá nhân (`/account`) cho người dùng đã đăng nhập: xem thông tin tổng quan tài khoản (email, vai trò, ngày tạo), cập nhật thông tin hồ sơ (`name`, `gender`, `phone`, `description`) qua `PATCH /auth/me`, đổi mật khẩu cá nhân qua `PATCH /auth/change-password`, và đăng xuất khỏi toàn bộ thiết bị qua `POST /auth/logout-all`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Nhất quán giao diện với `SettingsPage` (`src/pages/settings/settings.tsx`) & `DESIGN.md`:**
  - Dùng `PageContainer` + các khối `ProCard` (`variant="outlined" className="shadow-sm"`) cách nhau `gap-4`.
  - Tách từng khối thành component riêng theo quy tắc `1 component / file` (`rfce`, `kebab-case`).
- **Quy tắc Form Edit bất đồng bộ ([react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md)):**
  - Dùng `useForm({ resolver: zodResolver(updateProfileSchema), defaultValues, values })` để tự đồng bộ dữ liệu từ `useQuery(authMeQueryOptions())` vào form — **không** dùng `useEffect` gọi nhiều `setValue(...)` lẻ tẻ.
- **Quy tắc xóa trường nullable trên Backend (`PATCH /auth/me`):**
  - Khi người dùng xóa trắng `phone` hoặc `description`, hoặc bấm clear ở `<Select allowClear />` của `gender`, payload gửi lên BE **phải là `null`** (ví dụ `{ phone: null, gender: null, description: null }`) để BE cập nhật cột về `NULL`, không gửi chuỗi rỗng `""`.
- **Hậu xử lý đổi mật khẩu (`PATCH /auth/change-password`):**
  - BE thu hồi toàn bộ refresh token trong cùng transaction và trả `204 No Content`. Sau khi đổi mật khẩu thành công, FE dọn sạch token + cache (`clearAuthTokens()`, `dispatch(sessionCleared())`, `queryClient.clear()`), thông báo thành công và điều hướng về `/auth/login`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Trang chính & Tích hợp điều hướng
- [ ] **Tạo trang `src/pages/account/account.tsx`**
  - *Cần làm:*
    - Gọi `useDocumentTitle(ROUTE_TITLES.ACCOUNT)` và lấy `user` từ `useAuth()`.
    - Bọc bằng `<PageContainer title={ROUTE_TITLES.ACCOUNT}>` với grid layout `gap-4` gồm 4 `ProCard`:
      1. `AccountSummaryCard` — Thông tin tổng quan (read-only)
      2. `ProfileForm` — Cập nhật thông tin cá nhân (`PATCH /auth/me`)
      3. `ChangePasswordForm` — Đổi mật khẩu (`PATCH /auth/change-password`)
      4. `SessionSecurityCard` — Quản lý phiên đăng nhập (`POST /auth/logout-all`)
- [ ] **Kiểm tra điều hướng vào `/account`**
  - *Cần làm:* Đảm bảo có thể vào `/account` trực tiếp từ `HeaderUserMenu` (Phase 2); cân nhắc bổ sung hoặc giữ mục menu sidebar trong `src/constants/layout.constant.ts` tùy nhu cầu trải nghiệm (đảm bảo breadcrumb `ProLayout` hiển thị đúng tiêu đề `Tài khoản`).

### 3.2. Khối Xem tóm tắt tài khoản (`account-summary-card.tsx`)
- [ ] **Tạo `src/pages/account/components/account-summary-card.tsx`**
  - *Cần làm:*
    - Nhận `user: UserProfile` qua `interface AccountSummaryCardProps`.
    - Hiển thị Avatar chữ cái đầu, `user.name`, `user.email`, badge trạng thái hoạt động (`isActive`), danh sách `user.roles` dạng `<Tag>` (dùng `key={role}` — cấm dùng index), cùng mốc thời gian `createdAt` và `updatedAt` định dạng chuẩn (tách hàm format ngày giờ dùng chung ra `src/lib/format-date.ts`).

### 3.3. Form Cập nhật thông tin cá nhân (`profile-form.tsx`)
- [ ] **Tạo `src/pages/account/components/profile-form.tsx`**
  - *Cần làm:*
    - Nhận `user: UserProfile` qua `interface ProfileFormProps`.
    - Khởi tạo `useForm<UpdateProfileFormValues>` với `resolver: zodResolver(updateProfileSchema)` và `values` ánh xạ trực tiếp từ `user` (`name: user.name`, `gender: user.gender`, `phone: user.phone ?? ''`, `description: user.description ?? ''`).
    - Các trường chỉnh sửa:
      - `name`: `<Input maxLength={AUTH_FIELD_LIMITS.NAME_MAX_LENGTH} />`
      - `gender`: `<Select allowClear placeholder="Chọn giới tính" options={USER_GENDER_OPTIONS} />` (khi clear ánh xạ về `null`)
      - `phone`: `<Input placeholder="Ví dụ: 0912345678 hoặc +84 912 345 678" maxLength={AUTH_FIELD_LIMITS.PHONE_MAX_LENGTH} />`
      - `description`: `<Input.TextArea rows={3} placeholder="Giới thiệu ngắn về bản thân" />`
    - Chuẩn hóa payload trước khi gửi `PATCH /auth/me`:
      - `name`: `values.name.trim()`
      - `gender`: `values.gender ?? null`
      - `phone`: `values.phone.trim() || null`
      - `description`: `values.description.trim() || null`
    - Thanh nút hành động:
      - Nút "Lưu thay đổi": `type="primary" htmlType="submit" loading={isPending} disabled={!isDirty || isPending}`.
      - Nút "Hủy thay đổi": `type="default" htmlType="button" disabled={!isDirty || isPending} onClick={() => reset()}`.
    - Xử lý kết quả:
      - `onSuccess`: mutation đã cập nhật `authKeys.me()` bằng dữ liệu mới trả về → gọi `message.success('Cập nhật thông tin tài khoản thành công')`.
      - `onError`: gọi `applyServerFormErrors(...)` để gắn lỗi vào đúng trường hoặc `<Alert>` tổng quát.

### 3.4. Form Đổi mật khẩu (`change-password-form.tsx`)
- [ ] **Tạo `src/pages/account/components/change-password-form.tsx`**
  - *Cần làm:*
    - Khởi tạo `useForm<ChangePasswordFormValues>` với `resolver: zodResolver(changePasswordSchema)` và `defaultValues` rỗng.
    - 3 ô `<Input.Password>`: `currentPassword` (`autoComplete="current-password"`), `newPassword` (`autoComplete="new-password"`), `confirmNewPassword` (`autoComplete="new-password"`).
    - Hiển thị lưu ý ngắn (`text-xs text-foreground-muted`): sau khi đổi mật khẩu, tất cả thiết bị sẽ được đăng xuất để đảm bảo an toàn.
    - Khi submit: chỉ gửi `{ currentPassword, newPassword }` lên `PATCH /auth/change-password` (bỏ `confirmNewPassword`).
    - Xử lý kết quả:
      - `onSuccess`: hiển thị `message.success('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.')`, xóa phiên và điều hướng về `ROUTES.LOGIN`.
      - `onError`: ánh xạ `400 invalid_current_password` → `setError('currentPassword', ...)`, `400 password_unchanged` → `setError('newPassword', ...)`, `429 too_many_requests` & `422` qua `applyServerFormErrors(...)`.

### 3.5. Khối Bảo mật & Quản lý phiên (`session-security-card.tsx`)
- [ ] **Tạo `src/pages/account/components/session-security-card.tsx`**
  - *Cần làm:*
    - Cung cấp mô tả rõ ràng về việc thu hồi toàn bộ phiên đăng nhập trên các trình duyệt/thiết bị khác.
    - Nút "Đăng xuất khỏi tất cả thiết bị" (`danger`, `htmlType="button"`): mở hộp thoại xác nhận qua `modal.confirm(...)` từ `App.useApp()`, khi xác nhận thì gọi `logoutAll()`, thông báo thành công và chuyển về `ROUTES.LOGIN`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/lib/format-date.ts` | Helper thuần định dạng ngày giờ ISO (`createdAt`, `updatedAt`) |
| Mới | `src/pages/account/account.tsx` | Trang quản lý tài khoản cá nhân (`/account`) |
| Mới | `src/pages/account/components/account-summary-card.tsx` | Card hiển thị read-only thông tin tài khoản, vai trò, thời gian |
| Mới | `src/pages/account/components/profile-form.tsx` | Form cập nhật `name`, `gender`, `phone`, `description` (`PATCH /auth/me`) |
| Mới | `src/pages/account/components/change-password-form.tsx` | Form đổi mật khẩu (`PATCH /auth/change-password`) |
| Mới | `src/pages/account/components/session-security-card.tsx` | Card đăng xuất mọi thiết bị (`POST /auth/logout-all`) |

---

## 5. Tiêu chí kiểm chứng (Acceptance Criteria)

- [ ] Mở `/account` hiển thị chính xác `email`, `name`, `gender`, `phone`, `description`, `roles`, `createdAt`, `updatedAt` từ `GET /auth/me`.
- [ ] Cập nhật `name`, `gender`, `phone`, `description` thành công → tên trên `HeaderUserMenu` và dữ liệu form tự cập nhật ngay mà không cần reload trang.
- [ ] Xóa trắng `phone` / `description` và bấm clear `gender` rồi bấm lưu → payload gửi `null`, reload trang xác nhận cả 3 trường đều đã về `null`.
- [ ] Đổi mật khẩu nhập sai mật khẩu hiện tại → báo lỗi dưới `currentPassword` (`400 invalid_current_password`); nhập trùng mật khẩu cũ → báo lỗi dưới `newPassword` (`400 password_unchanged`).
- [ ] Đổi mật khẩu thành công → tự đăng xuất, chuyển về `/auth/login`, mật khẩu cũ không còn đăng nhập được và mật khẩu mới đăng nhập bình thường.
- [ ] "Đăng xuất tất cả thiết bị" hiện modal xác nhận, gọi `POST /auth/logout-all` (`204`), dọn phiên và chuyển về `/auth/login`.
- [ ] `yarn lint` và `yarn build` đạt `0 warnings, 0 errors`.
