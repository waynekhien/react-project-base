# Phase 4 — Trang Thông tin tài khoản, Cập nhật hồ sơ & Đổi mật khẩu

- **Trạng thái:** `[x]` Đã hoàn thành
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
- [x] **Tạo trang `src/pages/account/account.tsx`**
  - *Đã làm:*
    - Bọc bằng `<PageContainer title={ROUTE_TITLES.ACCOUNT}>` gồm 2 tab (`Tài khoản` và `Bảo mật`) và thanh nút Hủy / Lưu thay đổi trên `PageContainer.extra` khi ở tab Tài khoản.
    - Tab **Tài khoản**: `AccountProfilePhotoCard` + `AccountConnectedAccountsCard` (4 cột) và `AccountPersonalInfoCard` (8 cột).
    - Tab **Bảo mật**: `AccountChangePasswordCard` (7 cột) và `AccountSessionSecurityCard` (5 cột).
- [x] **Tích hợp điều hướng vào `/account`**
  - *Đã làm:* Vào trực tiếp từ mục **Hồ sơ** trong `MenuUserInfo` (`MainLayout`), breadcrumb `ProLayout` hiển thị đúng tiêu đề.

### 3.2. Khối Ảnh đại diện & Tài khoản liên kết
- [x] **Tạo `src/pages/account/components/account-profile-photo-card.tsx` & `account-connected-accounts-card.tsx`**
  - *Đã làm:* Hiển thị avatar chữ cái đầu (dùng chung `getAvatarInitials`) và danh sách liên kết Google/GitHub theo chuẩn `DESIGN.md`; các nút hành động tạm thông báo *"Chức năng đang trong quá trình phát triển"*.

### 3.3. Form Cập nhật thông tin cá nhân (`account-personal-info-card.tsx`)
- [x] **Tạo `src/pages/account/components/account-personal-info-card.tsx`, `gender-option-label.tsx` & `src/hooks/account/use-update-profile-form.ts`**
  - *Đã làm:*
    - Dùng `useForm<UpdateProfileFormValues>` với `resolver: zodResolver(updateProfileSchema)` và `values` đồng bộ trực tiếp từ `user`.
    - Hiển thị read-only `email`, cho phép chỉnh sửa `name`, `phone`, `gender` (`<Select allowClear />` kèm SVG icon Nam/Nữ/Khác), `description` (`TextArea` giới hạn `500` ký tự, `showCount`).
    - Chuẩn hóa payload gửi `null` khi người dùng xóa trắng `phone`/`description` hoặc clear `gender`, gọi `PATCH /auth/me`, cập nhật ngay cache `authKeys.me()` và hiển thị toast từ BE.

### 3.4. Form Đổi mật khẩu (`account-change-password-card.tsx`)
- [x] **Tạo `src/pages/account/components/account-change-password-card.tsx` & `src/hooks/account/use-change-password-form.ts`**
  - *Đã làm:*
    - 3 ô `<Input.Password>` (`currentPassword`, `newPassword`, `confirmNewPassword`) kèm thông báo đăng xuất toàn bộ thiết bị sau khi đổi mật khẩu.
    - Gửi `{ currentPassword, newPassword }` lên `PATCH /auth/change-password` qua `useChangePasswordMutation`.
    - Khi thành công (`204`): xóa phiên cục bộ, hiện toast thành công và chuyển về `/auth/login`.
    - Khi lỗi: ánh xạ `400 invalid_current_password` → `currentPassword`, `400 password_unchanged` → `newPassword`, `422` & `429` qua `applyServerFormErrors`.

### 3.5. Khối Quản lý phiên đăng nhập (`account-session-security-card.tsx`)
- [x] **Tạo `src/pages/account/components/account-session-security-card.tsx`, `public/image/session-security.svg` & `src/components/feedback/confirm-modal.tsx`**
  - *Đã làm:*
    - Hiển thị SVG minh họa bảo mật đa thiết bị tự đồng bộ `colorPrimary` và Light/Dark mode qua `useThemedSvgSrc`.
    - Nút **"Đăng xuất mọi thiết bị"** căn giữa sát đáy card, đồng bộ icon `RightSquareFilled` với dropdown và bổ sung hiệu ứng đổi nền danger khi hover/active (`.ant-btn-color-dangerous.ant-btn-variant-outlined` trong `src/index.css`).
    - Tách component dùng chung `<ConfirmModal>` (`src/components/feedback/confirm-modal.tsx` + `src/constants/confirm-modal.constant.ts`) nhận `title`, `subtitle`, `variant` (`danger` / `warning` / `info`), `confirmLoading` — gọi `useAuth().logoutAll()` (`POST /auth/logout-all`), chỉ dọn phiên & chuyển `/auth/login` khi thành công.

---

## 4. Danh sách file thực tế đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `public/image/session-security.svg` | SVG minh họa bảo mật phiên đa thiết bị đồng bộ theme |
| Mới | `src/constants/account.constant.ts` | Copy, field IDs, default values và error map cho trang Tài khoản |
| Mới | `src/constants/confirm-modal.constant.ts` | Variant và giá trị mặc định cho `ConfirmModal` |
| Mới | `src/components/feedback/confirm-modal.tsx` | Component modal xác nhận dùng chung nhận `title`, `subtitle`, `variant` |
| Mới | `src/hooks/account/use-update-profile-form.ts` | Hook form cập nhật hồ sơ (`PATCH /auth/me`) |
| Mới | `src/hooks/account/use-change-password-form.ts` | Hook form đổi mật khẩu (`PATCH /auth/change-password`) |
| Mới | `src/pages/account/account.tsx` | Trang quản lý tài khoản cá nhân (`/account`) |
| Mới | `src/pages/account/components/account-profile-photo-card.tsx` | Card ảnh đại diện |
| Mới | `src/pages/account/components/account-connected-accounts-card.tsx` | Card tài khoản liên kết |
| Mới | `src/pages/account/components/account-personal-info-card.tsx` | Form cập nhật thông tin cá nhân (`PATCH /auth/me`) |
| Mới | `src/pages/account/components/gender-option-label.tsx` | Label giới tính kèm SVG icon |
| Mới | `src/pages/account/components/account-change-password-card.tsx` | Form đổi mật khẩu (`PATCH /auth/change-password`) |
| Mới | `src/pages/account/components/account-session-security-card.tsx` | Card quản lý phiên & đăng xuất mọi thiết bị (`POST /auth/logout-all`) |

---

## 5. Kết quả kiểm chứng

- [x] Mở `/account` hiển thị chính xác `email`, `name`, `gender`, `phone`, `description` từ `GET /auth/me`.
- [x] Cập nhật `name`, `gender`, `phone`, `description` thành công → tên trên `MenuUserInfo` và form tự cập nhật ngay không cần reload.
- [x] Xóa trắng `phone` / `description` và clear `gender` → gửi `null` lên BE và giữ trạng thái trống sau khi reload.
- [x] Đổi mật khẩu sai mật khẩu hiện tại → báo lỗi dưới `currentPassword`; trùng mật khẩu cũ → báo lỗi dưới `newPassword`; thành công → tự đăng xuất về `/auth/login` và vô hiệu hóa phiên trên thiết bị khác.
- [x] "Đăng xuất mọi thiết bị" mở `ConfirmModal`, gọi `POST /auth/logout-all` (`204`), dọn phiên về `/auth/login` và thiết bị khác bị từ chối ngay ở request tiếp theo.
- [x] `yarn lint` và `yarn build` đạt `0 warnings, 0 errors`.
