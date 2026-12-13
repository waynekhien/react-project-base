# Phase 1 — Nền tảng OAuth FE: Types, Constants, Endpoints, Query Keys & TanStack Query Hooks

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Google OAuth FE](./overview.md)

---

## 1. Mục tiêu

Xây dựng lớp nền tảng dữ liệu, hằng số, helper single-flight và kết nối API (Axios + TanStack Query v5) dùng chung cho OAuth 2.0 (sẵn sàng cho Google và mở rộng GitHub) và `POST /auth/set-password`, khớp 100% hợp đồng với `nest-base`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [AGENTS.md](../../../AGENTS.md): cấm `any`, dùng `import type`, đặt tên file `kebab-case`, không duplicate `OAuthProvider` giữa `auth.type.ts` và `account.constant.ts`, không nuốt lỗi trong `try/catch`.
- Tuân thủ [.agents/rules/tanstack-query.md](../../../.agents/rules/tanstack-query.md): quản lý query key tập trung trong `query-key.constant.ts` & `auth.keys.ts`, truyền `signal?: AbortSignal` vào mọi `queryFn`.
- Đưa `/auth/oauth/providers` và `/auth/oauth/exchange` vào `AUTH_PUBLIC_ENDPOINTS` và `AUTH_REFRESH_EXCLUDED_ENDPOINTS` để `http-client.ts` không gắn Bearer cũ và không kích hoạt vòng lặp `POST /auth/refresh` khi gặp `401 invalid_oauth_exchange_code`.
- **Single-Flight Exchange (`src/lib/oauth.ts`):** Dùng module-level `Map<string, Promise<...>>` để React `<StrictMode>` không gửi trùng 2 request `POST /auth/oauth/exchange` cho cùng 1 one-time `code`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Types & Constants
- [x] **Mở rộng `src/types/auth.type.ts`**
  - *Công việc:* Định nghĩa `OAuthProvider` (`GOOGLE: 'google'`, `GITHUB: 'github'`), `OAuthIntent` (`LOGIN: 'login'`, `LINK: 'link'`), `ConnectedOAuthAccount` (`provider`, `email`, `connectedAt`), `OAuthProvidersResponseData`, `OAuthLinkInitResponseData`, `ExchangeOAuthCodePayload`, `SetPasswordPayload`, và bổ sung `hasPassword: boolean` vào `UserProfile`.
- [x] **Thống nhất `OAuthProvider` trong `src/constants/account.constant.ts`**
  - *Công việc:* Tái sử dụng `OAuthProvider` từ `src/types/auth.type.ts` thay cho `ConnectedAccountProvider` nội bộ để tránh trùng lặp.
- [x] **Tạo `src/constants/oauth.constant.ts`**
  - *Công việc:* Khai báo `OAUTH_CALLBACK_QUERY_PARAMS` (`code`, `intent`, `provider`, `status`, `errorCode`), `OAUTH_CALLBACK_STATUS` (`linked`, `error`), whitelist `OAUTH_CALLBACK_ERROR_CODES` và `OAUTH_PROVIDERS_STALE_TIME_MS` (`10 * 60 * 1000`).
- [x] **Cập nhật `api.constant.ts`, `auth-validation.constant.ts` & `query-key.constant.ts`**
  - *Công việc:*
    - `api.constant.ts`: thêm `SET_PASSWORD`, `OAUTH_PROVIDERS`, `OAUTH_EXCHANGE`, `OAUTH_ACCOUNTS`, các helper đường dẫn `getOAuthStartEndpoint(provider)`, `getOAuthLinkEndpoint(provider)`, `getOAuthUnlinkEndpoint(provider)`, và đưa `OAUTH_PROVIDERS` + `OAUTH_EXCHANGE` vào `AUTH_PUBLIC_ENDPOINTS`.
    - `auth-validation.constant.ts`: bổ sung 14 mã lỗi OAuth & password vào `AUTH_ERROR_CODES`.
    - `query-key.constant.ts`: thêm `OAUTH_PROVIDERS: 'oauth-providers'` và `OAUTH_ACCOUNTS: 'oauth-accounts'` vào `QUERY_KEY_SCOPE`.

### 3.2. Helper OAuth dùng chung (`src/lib/oauth.ts`)
- [x] **Tạo `src/lib/oauth.ts`**
  - *Công việc:* Viết `isOAuthProvider`, `isOAuthIntent` (type guards không dùng `as`), `buildOAuthStartUrl(provider)`, `startOAuthLogin(provider)` (`window.location.assign(...)`), và `exchangeOAuthCodeSingleFlight(code)` (dùng `Map` chống double-invoke dưới `<StrictMode>`).

### 3.3. Tầng Service, Queries & Mutations (`src/services/auth/`)
- [x] **Cập nhật `auth.keys.ts`:** Thêm `oauthProviders` & `oauthAccounts`.
- [x] **Cập nhật `auth.service.ts`:** Thêm `getEnabledOAuthProviders(signal?)`, `exchangeOAuthCode(payload)`, `getConnectedOAuthAccounts(signal?)`, `initOAuthAccountLink(provider)`, `unlinkOAuthAccount(provider)`, `setAccountPassword(payload)`.
- [x] **Cập nhật `auth.queries.ts`:** Thêm `oauthProvidersQueryOptions()` & `oauthAccountsQueryOptions(enabled = true)`.
- [x] **Cập nhật `auth.mutations.ts`:** Export `persistAuthenticatedSession`; thêm `useLinkOAuthMutation`, `useUnlinkOAuthMutation` (tự invalidate `authKeys.oauthAccounts()`), và `useSetPasswordMutation` (cập nhật `authKeys.me()`).

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/constants/oauth.constant.ts` | Query params, trạng thái callback và whitelist `errorCode` |
| Mới | `src/lib/oauth.ts` | Type guards, redirect helper & `exchangeOAuthCodeSingleFlight` |
| Sửa | `src/types/auth.type.ts` | Thêm `OAuthProvider`, `OAuthIntent`, `hasPassword` và payloads/responses OAuth |
| Sửa | `src/constants/account.constant.ts` | Dùng lại `OAuthProvider` từ `src/types/auth.type.ts` |
| Sửa | `src/constants/api.constant.ts` | Endpoints OAuth & `set-password`, cập nhật `AUTH_PUBLIC_ENDPOINTS` |
| Sửa | `src/constants/auth-validation.constant.ts` | Thêm 14 mã lỗi OAuth & password |
| Sửa | `src/constants/query-key.constant.ts` | Thêm scopes `OAUTH_PROVIDERS`, `OAUTH_ACCOUNTS` |
| Sửa | `src/services/auth/auth.keys.ts`, `auth.service.ts`, `auth.queries.ts`, `auth.mutations.ts` | Hoàn thiện tầng TanStack Query v5 cho OAuth & `set-password` |

---

## 5. Tiêu chí hoàn thành Phase 1

- [x] Toàn bộ types, endpoints, query keys và hooks biên dịch sạch (`tsc -b`), 0 `any`.
- [x] `AUTH_PUBLIC_ENDPOINTS` & `AUTH_REFRESH_EXCLUDED_ENDPOINTS` chứa `/auth/oauth/providers` và `/auth/oauth/exchange`.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
