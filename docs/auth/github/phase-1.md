# Phase 1 — Tích hợp Đăng nhập / Đăng ký GitHub trên `/auth/login` và `/auth/register`

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ GitHub OAuth FE](./overview.md)

---

## 1. Mục tiêu

Nâng cấp `useGithubAuth` và `GithubAuthButton` từ trạng thái placeholder sang luồng GitHub OAuth thật, đồng thời kích hoạt nút GitHub trong `AuthSocialSection` để tự động đồng bộ theo danh sách `enabledProviders` trả về từ `GET /api/v1/auth/oauth/providers`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Điều kiện tiên quyết:** Đã hoàn tất Phase 1–3 của [docs/auth/google/overview.md](../google/overview.md) (`src/lib/oauth.ts`, `oauthProvidersQueryOptions`, `/auth/oauth/callback`, `AuthSocialSection`, `SocialAuthButton` hỗ trợ `loading`).
- **Tái sử dụng không duplicate (Rule 5):** `useGithubAuth` gọi chung `startOAuthLogin(OAuthProvider.GITHUB)` từ `src/lib/oauth.ts` và có thể chia sẻ chung hook/helper quản lý `isRedirecting` + sự kiện `pageshow` (bfcache) với `useGoogleAuth`.
- Giữ nguyên cờ `isMonochromeIcon` trên `GithubAuthButton` để icon GitHub tự thích nghi Light/Dark mode chuẩn `theming.md`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Nâng cấp Hook & Nút GitHub
- [x] **Nâng cấp `src/hooks/auth/use-github-auth.ts`**
  - *Công việc:*
    - Thay `message.info(translate('social.inDevelopment'))` bằng `startOAuthLogin(OAuthProvider.GITHUB)` từ `src/lib/oauth.ts`.
    - Trả về `{ isRedirecting, handleGithubAuthClick }` và reset `isRedirecting = false` trên sự kiện `window` `pageshow` để nút không bị kẹt loading khi bấm Back từ GitHub về SPA.
- [x] **Cập nhật `src/components/auth/github-auth-button.tsx`**
  - *Công việc:* Thêm prop `loading?: boolean`, truyền `loading={loading ?? isRedirecting}` và `disabled={disabled || isRedirecting}` xuống `SocialAuthButton`, giữ nguyên `isMonochromeIcon`.

### 3.2. Kích hoạt GitHub trong `AuthSocialSection`
- [x] **Cập nhật `src/pages/auth/components/auth-social-section.tsx`**
  - *Công việc:*
    - Render `<GithubAuthButton>` khi `enabledProviders.includes(OAuthProvider.GITHUB)` với nhãn tương ứng `mode` (`social.githubLogin` cho `login`, `social.githubRegister` cho `register`).
    - Đồng bộ khóa chéo: khi người dùng bấm GitHub (`redirectingProvider === OAuthProvider.GITHUB`), disable đồng thời nút Google (và ngược lại) để tránh điều hướng trùng lặp.

---

## 4. Danh sách file dự kiến chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/hooks/auth/use-github-auth.ts` | Gọi `startOAuthLogin(OAuthProvider.GITHUB)` + quản lý `isRedirecting` (an toàn bfcache) |
| Sửa | `src/components/auth/github-auth-button.tsx` | Truyền `loading` & `isRedirecting` xuống `SocialAuthButton` |
| Sửa | `src/pages/auth/components/auth-social-section.tsx` | Bật hiển thị & đồng bộ khóa chéo cho `GithubAuthButton` theo `enabledProviders` |

---

## 5. Tiêu chí hoàn thành Phase 1

- [x] Khi BE bật GitHub: nút GitHub hiển thị trên `/auth/login` và `/auth/register`, bấm hiện trạng thái loading và điều hướng sang `/api/v1/auth/oauth/github`.
- [x] Khi BE chỉ bật GitHub (tắt Google): chỉ hiển thị nút GitHub (vẫn có `<Divider>`). Khi tắt cả 2: ẩn gọn cả khối.
- [x] Bấm Back từ trang đăng nhập GitHub về `/auth/login` không bị kẹt trạng thái loading/disabled.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
