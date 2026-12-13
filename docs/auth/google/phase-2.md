# Phase 2 — Route & Trang xử lý OAuth Callback (`/auth/oauth/callback`) An toàn `<StrictMode>`

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Google OAuth FE](./overview.md)

---

## 1. Mục tiêu

Xây dựng trang callback dùng chung `/auth/oauth/callback` xử lý toàn bộ 3 nhánh redirect trả về từ `nest-base` (**Đăng nhập `intent=login`**, **Liên kết `intent=link`**, và **Lỗi `status=error`**), đảm bảo hoạt động cho cả người dùng chưa đăng nhập lẫn đã đăng nhập, miễn nhiễm double-exchange dưới `<StrictMode>`, dọn sạch `code` khỏi lịch sử trình duyệt và chỉ dịch lỗi từ whitelist `errorCode`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Bắt buộc đặt route `/auth/oauth/callback` NGOÀI cả `GuestRoute` và `ProtectedRoute` trong `src/app.tsx`** để phục vụ đồng thời `intent=login` (khi `unauthenticated`) và `intent=link` (khi `authenticated`).
- **Chống Race Condition với `AuthProvider` bootstrap refresh:** Nhờ `persistAuthenticatedSession` tự gọi `bumpAuthSessionEpoch()`, kết quả refresh bootstrap cũ (nếu còn đang bay) sẽ bị vô hiệu hóa khi `POST /auth/oauth/exchange` hoàn tất.
- **Bảo mật URL:** Không render chuỗi tự do từ query string; chỉ map `errorCode` trong `OAUTH_CALLBACK_ERROR_CODES` sang `auth.oauth.errors.*`; luôn dùng `window.history.replaceState` / `navigate(..., { replace: true })` để xóa `?code=...` khỏi lịch sử trình duyệt.
- Tuân thủ Rule 4 (`rfce`, 1 component / file) và `theming.md` (100% semantic tokens).

---

## 3. Checklist đầu việc chi tiết

### 3.1. Định tuyến
- [x] **Cập nhật `src/constants/routes.constant.ts`:** Thêm `ROUTES.OAUTH_CALLBACK = '/auth/oauth/callback'` và `ROUTE_TITLE_KEYS.OAUTH_CALLBACK = 'routes.oauthCallback'`.
- [x] **Đăng ký lazy route trong `src/app.tsx`:** Thêm `const OAuthCallbackPage = lazy(() => import('./pages/auth/oauth-callback.tsx'))` nằm ngoài `GuestRoute` và `ProtectedRoute`.

### 3.2. Component hiển thị lỗi (`src/pages/auth/components/oauth-callback-error.tsx`)
- [x] **Tạo `OAuthCallbackError` (`rfce`, 1 component / file)**
  - *Công việc:* Bố cục căn giữa toàn màn hình (`min-h-screen bg-canvas flex items-center justify-center p-4`), card semantic (`max-w-md w-full rounded-xl border border-default bg-surface p-6 shadow-sm`) gồm `BrandLogo`, icon cảnh báo, tiêu đề (`text-heading`), mô tả hướng dẫn (`text-foreground-muted`) và nút CTA `Button type="primary"` quay về `backTo` bằng `replace`.

### 3.3. Trang xử lý Callback (`src/pages/auth/oauth-callback.tsx`)
- [x] **Xây dựng `OAuthCallbackPage` xử lý 3 nhánh**
  - *Công việc:*
    - Gắn `useDocumentTitle(translateCommon(ROUTE_TITLE_KEYS.OAUTH_CALLBACK))`, đọc `useSearchParams()`.
    - **Nhánh 1 (`status === 'error'`):** Xóa query qua `window.history.replaceState`; xác định `backTo` (`intent === 'link'` → `ROUTES.ACCOUNT`, ngược lại → `ROUTES.LOGIN`). Với `oauth_access_denied` / `oauth_provider_already_linked`: bắn toast nhẹ (dùng ref guard tránh bắn 2 lần trong `<StrictMode>`) rồi `navigate(backTo, { replace: true })`. Với các lỗi cần đọc hướng dẫn (`oauth_email_already_registered`, `oauth_email_not_verified`, `oauth_account_already_linked`, `oauth_invalid_state`, `user_deactivated`...): render `<OAuthCallbackError />`.
    - **Nhánh 2 (`intent === 'link' && status === 'linked'`):** Invalidate `authKeys.oauthAccounts()` & `authKeys.me()`, bắn đúng 1 toast thành công kèm tên provider, rồi `navigate(ROUTES.ACCOUNT, { replace: true })`.
    - **Nhánh 3 (`intent === 'login' && code`):** Xóa `code` khỏi URL ngay lập tức; gọi `exchangeOAuthCodeSingleFlight(code)` → thành công thì gọi `persistAuthenticatedSession(queryClient, dispatch, response.data)`, hiện toast `response.message`, `navigate(ROUTES.HOME, { replace: true })`; thất bại thì render `<OAuthCallbackError />` với nút về `ROUTES.LOGIN`.
    - **Mặc định (thiếu tham số):** `navigate(ROUTES.LOGIN, { replace: true })`; trong lúc đang xử lý hiển thị `<PageLoading />`.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/pages/auth/components/oauth-callback-error.tsx` | Card hiển thị lỗi callback theo chuẩn `DESIGN.md` |
| Mới | `src/pages/auth/oauth-callback.tsx` | Trang điều phối 3 nhánh callback (`login`, `link`, `error`) |
| Sửa | `src/constants/routes.constant.ts` | Thêm `ROUTES.OAUTH_CALLBACK` & `ROUTE_TITLE_KEYS.OAUTH_CALLBACK` |
| Sửa | `src/app.tsx` | Đăng ký route `/auth/oauth/callback` ngoài cả 2 route guards |

---

## 5. Tiêu chí hoàn thành Phase 2

- [x] Mở `/auth/oauth/callback?intent=login&provider=google&code=test` dưới `<StrictMode>` chỉ gửi **duy nhất 1** request `POST /api/v1/auth/oauth/exchange`.
- [x] Nhánh `intent=link&provider=google&status=linked` khi đã đăng nhập không bị `GuestRoute` chặn và chuyển sạch về `/account`.
- [x] Nhánh lỗi chỉ dịch từ whitelist `errorCode`, không bao giờ hiển thị chuỗi tự do từ URL, và xóa sạch query khỏi thanh địa chỉ.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
