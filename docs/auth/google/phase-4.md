# Phase 4 — Trang Hồ sơ `/account`: Liên kết / Hủy liên kết Google & Thiết lập mật khẩu (`set-password`)

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Google OAuth FE](./overview.md)

---

## 1. Mục tiêu

Nâng cấp thẻ **Tài khoản liên kết** (`AccountConnectedAccountsCard`) trên `/account` kết nối API thật để liên kết và hủy liên kết Google an toàn (có `ConfirmModal` và khóa gỡ phương thức đăng nhập cuối cùng), đồng thời xây dựng thẻ **Thiết lập mật khẩu** (`AccountSetPasswordCard`) trong tab Bảo mật cho tài khoản tạo qua Google (`user.hasPassword === false`).

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Tự tính toán logic bên trong component (Rule 7):** `AccountConnectedAccountsCard` tự gọi `useQuery(oauthAccountsQueryOptions())` & `useQuery(oauthProvidersQueryOptions())` và suy diễn trạng thái từ `hasPassword`, thay vì bắt `AccountPage` xử lý trung gian.
- **Tách component dòng (Rule 4 & Rule 6):** Tách `account-connected-account-item.tsx` (`rfce`) để `.map()` trong `AccountConnectedAccountsCard` dùng implicit return gọn gàng (`arrow-body-style: as-needed`).
- **Chống tự khóa tài khoản trên UI:** `const canUnlink = hasPassword || connectedAccounts.length > 1`. Khi `!canUnlink`, nút **Hủy liên kết** chuyển sang `disabled` kèm `<Tooltip>` giải thích rõ ràng.
- **Định dạng ngày liên kết chuẩn `.agents/rules/date-time.md`:** Dùng `formatDate(connectedAccount.connectedAt, DATE_FORMATS.DISPLAY_DATE)` từ `src/lib/date.ts`.
- **Tách riêng `AccountSetPasswordCard` (Rule 4 & `.agents/rules/react-hook-form-zod.md`):** Không trộn điều kiện 2 form vào `AccountChangePasswordCard`; dùng `createSetPasswordSchema(translate)`, `<Controller>`, `<Form component={false}>`, `useRevalidateFormOnLocaleChange`, và loại bỏ `confirmNewPassword` trước khi gọi `POST /auth/set-password`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Quản lý Tài khoản liên kết (`AccountConnectedAccountsCard`)
- [x] **Tạo `src/pages/account/components/account-connected-account-item.tsx` (`rfce`)**
  - *Công việc:* Hiển thị icon provider (`SocialProviderIcon`), tên provider, trạng thái:
    - Đã liên kết: email provider + ngày liên kết (format qua `src/lib/date.ts`) + `Tag` semantic (`success`), nút **Hủy liên kết** (`danger`, `disabled={!canUnlink || ...}`, bọc `<Tooltip>` khi `!canUnlink`).
    - Chưa liên kết: nhãn `connected.notConnected` (hoặc `connected.unavailable` nếu server chưa bật), nút **Liên kết** (`disabled={!isEnabled || ...}`).
- [x] **Nâng cấp `src/pages/account/components/account-connected-accounts-card.tsx`**
  - *Công việc:*
    - Nhận `hasPassword: boolean`, `className?: string` (gỡ prop `onActionClick`).
    - Dùng `useQuery(oauthAccountsQueryOptions())`, `useQuery(oauthProvidersQueryOptions())` (hiện `<Skeleton>` khi tải lần đầu).
    - Nút **Liên kết** gọi `useLinkOAuthMutation()` (`POST /auth/oauth/:provider/link`) → `window.location.assign(data.authorizationUrl)`; xử lý lỗi toast + invalidate nếu `oauth_provider_already_linked`.
    - Nút **Hủy liên kết** mở `<ConfirmModal>` xác nhận → gọi `useUnlinkOAuthMutation()` (`DELETE /auth/oauth/:provider`) → toast thành công, đóng modal; lỗi thì hiện toast từ BE và đồng bộ query nếu cần.

### 3.2. Thiết lập Mật khẩu cho tài khoản OAuth-only
- [x] **Thêm `createSetPasswordSchema` & hằng số form**
  - *Công việc:*
    - `src/schemas/auth.schema.ts`: thêm `createSetPasswordSchema(translate)` (`newPassword` đạt độ mạnh chuẩn, `confirmNewPassword` khớp `newPassword`) + `export type SetPasswordFormValues`.
    - `src/constants/account.constant.ts`: thêm `ACCOUNT_FORM_IDS.SET_PASSWORD`, `ACCOUNT_SET_PASSWORD_FIELD_IDS`, `DEFAULT_SET_PASSWORD_VALUES`, `SET_PASSWORD_FORM_FIELDS`.
- [x] **Tạo `src/hooks/account/use-set-password-form.ts`**
  - *Công việc:* Khởi tạo `useForm<SetPasswordFormValues>` + `zodResolver` + `useRevalidateFormOnLocaleChange`, submit `{ newPassword }` qua `useSetPasswordMutation()`, reset form + toast từ BE; lỗi thì ánh xạ qua `applyServerFormErrors` (và invalidate `authKeys.me()` nếu nhận `password_already_set`).
- [x] **Tạo `src/pages/account/components/account-set-password-card.tsx` (`rfce`)**
  - *Công việc:* Dựng `ProCard` đồng nhất phong cách `AccountChangePasswordCard` với 2 ô `<Input.Password autoComplete="new-password">`, thông báo ngắn và nút **Thiết lập mật khẩu** + **Hủy**.

### 3.3. Cập nhật `AccountPage` & `useChangePasswordForm`
- [x] **Cập nhật `src/pages/account/account.tsx`:** Truyền `hasPassword={user.hasPassword}` cho `AccountConnectedAccountsCard`; trong tab Bảo mật render `{user.hasPassword ? <AccountChangePasswordCard /> : <AccountSetPasswordCard />}`.
- [x] **Cập nhật `src/hooks/account/use-change-password-form.ts`:** Nếu gặp `AUTH_ERROR_CODES.PASSWORD_NOT_SET`, gọi `invalidateQueries({ queryKey: authKeys.me() })`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/pages/account/components/account-connected-account-item.tsx` | Component từng dòng provider trong thẻ Tài khoản liên kết |
| Mới | `src/hooks/account/use-set-password-form.ts` | Hook quản lý form thiết lập mật khẩu lần đầu |
| Mới | `src/pages/account/components/account-set-password-card.tsx` | Card thiết lập mật khẩu trong tab Bảo mật |
| Sửa | `src/schemas/auth.schema.ts` | Thêm `createSetPasswordSchema` & `SetPasswordFormValues` |
| Sửa | `src/constants/account.constant.ts` | Thêm constants cho form thiết lập mật khẩu |
| Sửa | `src/pages/account/components/account-connected-accounts-card.tsx` | Kết nối API liên kết / hủy liên kết thật + `ConfirmModal` |
| Sửa | `src/hooks/account/use-change-password-form.ts` | Xử lý tự đồng bộ khi gặp `password_not_set` |
| Sửa | `src/pages/account/account.tsx` | Truyền `hasPassword` và chuyển đổi `ChangePassword` / `SetPassword` |

---

## 5. Tiêu chí hoàn thành Phase 4

- [x] `/account` hiển thị đúng trạng thái Google đã/chưa liên kết, email Google và ngày liên kết format bằng `src/lib/date.ts`.
- [x] Bấm **Liên kết** đi qua Google rồi quay về `/account` cập nhật ngay trạng thái đã liên kết.
- [x] Khi là tài khoản Google-only (`hasPassword: false`), nút **Hủy liên kết** Google bị disable kèm `Tooltip`; sau khi đặt mật khẩu ở tab Bảo mật, card tự chuyển sang **Đổi mật khẩu** và nút Hủy liên kết Google mở khóa bình thường.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
