# Phase 3 — Tích hợp Đăng nhập / Đăng ký Google trên `/auth/login` và `/auth/register`

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Google OAuth FE](./overview.md)

---

## 1. Mục tiêu

Nâng cấp `useGoogleAuth`, `SocialAuthButton`, `GoogleAuthButton` từ placeholder sang luồng Google OAuth thật, đồng thời tạo khối dùng chung `AuthSocialSection` đồng bộ theo `GET /api/v1/auth/oauth/providers` cho cả `LoginPage` và `RegisterPage`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tận dụng 100% khung nút `SocialAuthButton` & `GoogleAuthButton` cùng icon `public/icon/google.svg`.
- **Tách `AuthSocialSection` (`rfce`, 1 component / file)** để tránh lặp lại logic đọc `oauthProvidersQueryOptions()` và quản lý trạng thái `redirectingProvider` giữa `LoginPage` và `RegisterPage` (Rule 5).
- **Xử lý linh hoạt cấu hình server:** Chỉ hiển thị nút Google khi `'google'` có trong `enabledProviders` trả về từ `GET /api/v1/auth/oauth/providers`; nếu không có provider nào bật thì ẩn luôn cả khối `<Divider>`.
- **An toàn bfcache:** Đặt lại `isRedirecting = false` trên sự kiện `window` `pageshow` để nút không bị kẹt trạng thái loading khi người dùng bấm nút Back từ trang đăng nhập Google về lại SPA.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Nâng cấp `useGoogleAuth` & Nút Google
- [x] **Nâng cấp `src/hooks/auth/use-google-auth.ts`**
  - *Công việc:* Thay `message.info(translate('social.inDevelopment'))` bằng `startOAuthLogin(OAuthProvider.GOOGLE)` từ `src/lib/oauth.ts`, trả về `{ isRedirecting, handleGoogleAuthClick }` có listener `pageshow` reset `isRedirecting`.
- [x] **Cập nhật `src/components/auth/social-auth-button.tsx` và `google-auth-button.tsx`**
  - *Công việc:* Thêm prop `loading?: boolean` (hiển thị `<LoadingOutlined spin />` thay icon khi đang redirect và khóa `disabled={disabled || loading}`), giữ `type="button"` và semantic tokens.

### 3.2. Khối `AuthSocialSection` cho `LoginPage` & `RegisterPage`
- [x] **Tạo `src/pages/auth/components/auth-social-section.tsx` (`rfce`)**
  - *Công việc:*
    - Nhận `mode: 'login' | 'register'`, `disabled?: boolean`.
    - Dùng `useQuery(oauthProvidersQueryOptions())`. Nếu không có provider khả dụng → trả về `null`.
    - Hiển thị `<Divider plain>{translate('social.divider')}</Divider>` cùng `<GoogleAuthButton>` khi `enabledProviders.includes(OAuthProvider.GOOGLE)` (sẵn sàng mở rộng gắn `<GithubAuthButton>` ở tài liệu GitHub).
    - Khóa đồng bộ khi đang redirect để chống double-click.
- [x] **Cập nhật `src/pages/auth/login.tsx` và `src/pages/auth/register.tsx`**
  - *Công việc:* Thay thế khối `<Divider>` + nút social tĩnh bằng `<AuthSocialSection mode="login" disabled={isSubmitting} />` và `<AuthSocialSection mode="register" disabled={isSubmitting} />`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/pages/auth/components/auth-social-section.tsx` | Khối `Divider` + nút OAuth đồng bộ động với `GET /auth/oauth/providers` |
| Sửa | `src/hooks/auth/use-google-auth.ts` | Gọi `startOAuthLogin(OAuthProvider.GOOGLE)` + trạng thái `isRedirecting` |
| Sửa | `src/components/auth/social-auth-button.tsx` | Bổ sung prop `loading` |
| Sửa | `src/components/auth/google-auth-button.tsx` | Truyền `loading` & `isRedirecting` xuống `SocialAuthButton` |
| Sửa | `src/pages/auth/login.tsx` & `register.tsx` | Tích hợp `AuthSocialSection` |

---

## 5. Tiêu chí hoàn thành Phase 3

- [x] Khi BE bật Google: nút Google hiển thị đúng trên `/auth/login` và `/auth/register`, bấm hiện spinner và chuyển hướng tới `/api/v1/auth/oauth/google`.
- [x] Khi BE tắt toàn bộ OAuth providers: khối `Divider` + nút social ẩn gọn sạch sẽ.
- [x] Bấm Back từ trang Google về `/auth/login` không bị kẹt trạng thái loading/disabled.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
