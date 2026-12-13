# Tài liệu Tổng quan & Kế hoạch Triển khai Google OAuth 2.0 / OIDC — `react-project-base` (FE)

Tài liệu tổng hợp kiến trúc Frontend, lớp nền tảng OAuth dùng chung, hợp đồng API kết nối với `nest-base`, quy ước kỹ thuật (TanStack Query v5, Redux Toolkit, React Hook Form + Zod v4, i18n, Semantic Tokens) và **theo dõi tiến độ triển khai theo từng Phase** cho tính năng **Đăng nhập / Đăng ký bằng Google**, **Liên kết / Hủy liên kết Google** và **Thiết lập mật khẩu cho tài khoản OAuth-only** trên Frontend.

Quy ước trạng thái:
- `[x]` — Đã hoàn thành và kiểm chứng
- `[ ]` — Chưa thực hiện

> **Quan hệ với tài liệu GitHub FE ([docs/auth/github/overview.md](../github/overview.md)):**
> Bộ tài liệu `google/` đồng thời thiết lập **lớp nền tảng OAuth đa nhà cung cấp trên FE** (`OAuthProvider`, `src/lib/oauth.ts` Single-Flight Exchange, `/auth/oauth/callback`, `AuthSocialSection`, `AccountConnectedAccountsCard`, `AccountSetPasswordCard`). Khi triển khai tiếp [GitHub OAuth FE](../github/overview.md), toàn bộ hạ tầng này được tái sử dụng trực tiếp.

Liên kết liên quan:
- Tài liệu nền tảng Module Auth FE: [docs/auth/overview.md](../overview.md)
- Tài liệu tích hợp GitHub OAuth FE: [docs/auth/github/overview.md](../github/overview.md)

---

## 1. Tổng quan tiến độ các Phase

### Hạ tầng nền tảng sẵn có trên FE
- [x] Khung nút `src/components/auth/social-auth-button.tsx`, `google-auth-button.tsx`, icon `public/icon/google.svg` và hook placeholder `src/hooks/auth/use-google-auth.ts`
- [x] Thẻ UI `src/pages/account/components/account-connected-accounts-card.tsx` và cấu hình `CONNECTED_ACCOUNT_ITEMS` (`src/constants/account.constant.ts`) trên `/account`
- [x] Kiến trúc phiên `HttpOnly Cookie` + In-Memory `accessToken` + `BroadcastChannel` (`auth-sync.ts`) + `authSessionEpoch` (`http-client.ts`) + Vite dev proxy (`/api/v1` → `http://localhost:3000`)
- [x] Hệ thống đa ngôn ngữ `i18next` (`en` mặc định / `vi`) đồng bộ header `Accept-Language` với BE

### Danh sách các Phase triển khai
- [x] [Phase 1 — Nền tảng OAuth FE: Types, Constants, Endpoints, Query Keys & TanStack Query Hooks](./phase-1.md)
- [x] [Phase 2 — Route & Trang xử lý OAuth Callback (`/auth/oauth/callback`) An toàn `<StrictMode>`](./phase-2.md)
- [x] [Phase 3 — Tích hợp Đăng nhập / Đăng ký Google trên `/auth/login` và `/auth/register`](./phase-3.md)
- [x] [Phase 4 — Trang Hồ sơ `/account`: Liên kết / Hủy liên kết Google & Thiết lập mật khẩu (`set-password`)](./phase-4.md)
- [x] [Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End Google (FE ↔ BE)](./phase-5.md)

---

## 2. Chi tiết nhanh các phần việc theo từng Phase

### Phase 1 — Nền tảng OAuth FE: Types, Constants, Endpoints & TanStack Query ([chi tiết](./phase-1.md))
- [x] Định nghĩa `OAuthProvider` (`'google' | 'github'`), `OAuthIntent` (`'login' | 'link'`), `ConnectedOAuthAccount`, `OAuthProvidersResponseData`, `OAuthLinkInitResponseData`, `ExchangeOAuthCodePayload`, `SetPasswordPayload` và bổ sung `hasPassword: boolean` vào `UserProfile` (`src/types/auth.type.ts`)
- [x] Khai báo endpoints OAuth & `set-password` trong `src/constants/api.constant.ts`, đưa `/auth/oauth/providers` và `/auth/oauth/exchange` vào `AUTH_PUBLIC_ENDPOINTS` & `AUTH_REFRESH_EXCLUDED_ENDPOINTS`
- [x] Bổ sung 14 mã lỗi vào `AUTH_ERROR_CODES` (`auth-validation.constant.ts`), hằng số callback vào `src/constants/oauth.constant.ts` và scopes mới vào `query-key.constant.ts` / `auth.keys.ts`
- [x] Tạo `src/lib/oauth.ts` chứa type guards, `buildOAuthStartUrl`, `startOAuthLogin` và `exchangeOAuthCodeSingleFlight` (an toàn React `<StrictMode>`)
- [x] Mở rộng `src/services/auth/` (`auth.service.ts`, `auth.queries.ts`, `auth.mutations.ts`) và export `persistAuthenticatedSession`

### Phase 2 — Route & Trang xử lý OAuth Callback (`/auth/oauth/callback`) ([chi tiết](./phase-2.md))
- [x] Thêm `ROUTES.OAUTH_CALLBACK` & `ROUTE_TITLE_KEYS.OAUTH_CALLBACK`, đăng ký route `/auth/oauth/callback` trong `src/app.tsx` **nằm ngoài cả `GuestRoute` và `ProtectedRoute`**
- [x] Tạo `src/pages/auth/oauth-callback.tsx` và `src/pages/auth/components/oauth-callback-error.tsx` (`rfce`, 1 component/file, semantic tokens)
- [x] Xử lý đủ 3 nhánh (`intent=login&code=...`, `intent=link&status=linked`, `status=error&errorCode=...`), dọn sạch query `code` khỏi lịch sử trình duyệt và chỉ dịch lỗi từ whitelist `errorCode` → i18n

### Phase 3 — Tích hợp Đăng nhập / Đăng ký Google ([chi tiết](./phase-3.md))
- [x] Nâng cấp `src/hooks/auth/use-google-auth.ts` gọi `startOAuthLogin(OAuthProvider.GOOGLE)` kèm `isRedirecting` (tự reset trên sự kiện `pageshow` bfcache)
- [x] Bổ sung prop `loading` cho `SocialAuthButton` & `GoogleAuthButton`
- [x] Tạo `src/pages/auth/components/auth-social-section.tsx` (`rfce`) đọc `useQuery(oauthProvidersQueryOptions())` và hiển thị nút Google khi server bật Google trên `LoginPage` & `RegisterPage`

### Phase 4 — Trang Hồ sơ `/account`: Liên kết Google & Thiết lập mật khẩu ([chi tiết](./phase-4.md))
- [x] Tạo `src/pages/account/components/account-connected-account-item.tsx` (`rfce`) và nâng cấp `account-connected-accounts-card.tsx` kết nối `useQuery(oauthAccountsQueryOptions())`, `useLinkOAuthMutation()`, `useUnlinkOAuthMutation()` + `ConfirmModal`, khóa nút hủy liên kết kèm `Tooltip` khi `!hasPassword && connectedAccounts.length <= 1`
- [x] Định dạng ngày liên kết qua `src/lib/date.ts` & `DATE_FORMATS.DISPLAY_DATE` (tuân thủ `.agents/rules/date-time.md`)
- [x] Thêm `createSetPasswordSchema` (`src/schemas/auth.schema.ts`), `useSetPasswordForm` (`src/hooks/account/use-set-password-form.ts`), `AccountSetPasswordCard` (`src/pages/account/components/account-set-password-card.tsx`) và chuyển đổi tự động theo `user.hasPassword` trong `src/pages/account/account.tsx`

### Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng E2E Google ([chi tiết](./phase-5.md))
- [x] Đồng bộ 1-1 toàn bộ i18n keys mới vào `src/locales/{en,vi}/{common,auth,account}.json`
- [x] Kiểm chứng Light/Dark/System, `colorPrimary`, Responsive Mobile/Tablet/Desktop, `yarn lint`, `yarn build` (chờ người dùng test E2E trực tiếp với tài khoản Google trên trình duyệt)

---

## 3. Luồng tương tác Google OAuth (FE ↔ BE)

```mermaid
sequenceDiagram
  autonumber
  actor User as Người dùng
  participant FE as react-project-base (SPA)
  participant BE as nest-base (/api/v1/auth/oauth)
  participant Google as Google OAuth / OIDC

  rect rgb(240, 247, 255)
    Note over User,Google: Luồng 1 — Đăng nhập / Đăng ký Google (LoginPage / RegisterPage)
    User->>FE: Bấm "Đăng nhập bằng Google"
    FE->>BE: window.location.assign(ENV.API_BASE_URL + '/auth/oauth/google')
    BE-->>FE: 302 → Google Authorize (Set-Cookie: oauth_state)
    User->>Google: Chọn tài khoản Google & chấp thuận
    Google-->>BE: 302 → /api/v1/auth/oauth/google/callback?code=...&state=...
    BE-->>FE: 302 → /auth/oauth/callback?intent=login&provider=google&code=oneTimeCode
    FE->>BE: POST /auth/oauth/exchange { code } (Single-Flight, withCredentials, X-Requested-With)
    BE-->>FE: 200 OK { accessToken, user } + Set-Cookie: refresh_token (HttpOnly)
    FE->>FE: persistAuthenticatedSession() → RAM + QueryCache + Redux + BroadcastChannel
    FE->>User: Toast thành công & navigate('/', { replace: true })
  end

  rect rgb(243, 250, 244)
    Note over User,Google: Luồng 2 — Liên kết Google (/account)
    User->>FE: Bấm "Liên kết" Google tại AccountConnectedAccountsCard
    FE->>BE: POST /auth/oauth/google/link (Authorization: Bearer accessToken)
    BE-->>FE: 200 OK { authorizationUrl } + Set-Cookie: oauth_state (intent: 'link')
    FE->>Google: window.location.assign(authorizationUrl)
    Google-->>BE: 302 → /api/v1/auth/oauth/google/callback?code=...&state=...
    BE-->>FE: 302 → /auth/oauth/callback?intent=link&provider=google&status=linked
    FE->>FE: invalidateQueries(oauthAccounts, me) + Toast liên kết thành công
    FE->>User: navigate('/account', { replace: true })
  end
```

---

## 4. Kiến trúc State & Quy chuẩn bắt buộc

| Tầng | Công cụ bắt buộc | Vai trò | Tài liệu quy tắc |
| :--- | :--- | :--- | :--- |
| **Server State** | **TanStack Query v5** | Quản lý `GET /auth/oauth/providers`, `GET /auth/oauth/accounts`, `link`, `unlink`, `setPassword`. Không nhân bản sang Redux. | [tanstack-query.md](../../../.agents/rules/tanstack-query.md) |
| **Single-Flight Exchange** | **`Map<code, Promise>` (`src/lib/oauth.ts`)** | Chống React `<StrictMode>` gửi trùng 2 request `POST /auth/oauth/exchange` cho cùng 1 one-time `code`. | [AGENTS.md](../../../AGENTS.md) |
| **Session & Multi-tab** | **RAM (`auth-token.ts`) + `BroadcastChannel`** | Tái sử dụng `persistAuthenticatedSession` để đồng bộ phiên đăng nhập Google sang các tab đang mở. | [redux.md](../../../.agents/rules/redux.md) |
| **Form & Validation** | **React Hook Form + Zod v4** | Form Thiết lập mật khẩu dùng `createSetPasswordSchema(translate)` + `<Controller>` + `<Form component={false}>` + `useRevalidateFormOnLocaleChange`. | [react-hook-form-zod.md](../../../.agents/rules/react-hook-form-zod.md) |
| **Date Formatting** | **`src/lib/date.ts` + `DATE_FORMATS`** | Định dạng `connectedAt` tập trung, cấm import trực tiếp `dayjs`. | [date-time.md](../../../.agents/rules/date-time.md) |
| **i18n** | **`i18next` + `react-i18next`** | Toàn bộ chuỗi nằm trong `src/locales/{en,vi}/`; dùng `const { t: translate } = useTranslation(...)`. | [i18n.md](../../../.agents/rules/i18n.md) |
| **Styling & UI** | **Semantic Tokens + AntD v6** | Cấm `dark:*` và màu palette thô; 1 component / file (`rfce`); toast qua `App.useApp()`. | [theming.md](../../../.agents/rules/theming.md) · [DESIGN.md](../../../DESIGN.md) |

> **Biến môi trường FE:** Không thêm bất kỳ `GOOGLE_CLIENT_ID` hay secret nào vào `.env` của Frontend. Toàn bộ bí mật nằm ở Backend `nest-base`; FE chỉ dùng sẵn `ENV.API_BASE_URL`.

---

## 5. Đầu mục API kết nối Backend (`/api/v1/auth`)

| Nhóm | Method | Endpoint | Auth | Payload gửi đi | Dữ liệu trả về (`data`) | Hành động FE sau khi thành công |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| Cấu hình | `GET` | `/auth/oauth/providers` | Public | — | `{ providers: OAuthProvider[] }` (`200`) | Hiển thị các nút nhà cung cấp đang bật trên server |
| Đăng nhập | `GET` | `/auth/oauth/google` | Public (Redirect) | — | `302 Found` → Google | Điều hướng toàn trang bằng `window.location.assign(...)` |
| Đổi phiên | `POST` | `/auth/oauth/exchange` | Public + CSRF | `{ code }` | `LoginResponseData` (`200`, `Set-Cookie` HttpOnly) | Gọi `persistAuthenticatedSession(...)`, toast từ BE, `navigate('/', { replace: true })` |
| Liên kết | `GET` | `/auth/oauth/accounts` | Bearer | — | `ConnectedOAuthAccount[]` (`200`) | Hiển thị trạng thái liên kết, email & ngày liên kết trên `/account` |
| Liên kết | `POST` | `/auth/oauth/google/link` | Bearer | — | `{ authorizationUrl }` (`200`, `Set-Cookie` `oauth_state`) | Điều hướng toàn trang `window.location.assign(data.authorizationUrl)` |
| Liên kết | `DELETE` | `/auth/oauth/google` | Bearer | — | Rỗng (`204`) | `invalidateQueries(authKeys.oauthAccounts())`, đóng `ConfirmModal`, hiện toast thành công |
| Mật khẩu | `POST` | `/auth/set-password` | Bearer | `{ newPassword }` | `UserProfile` (`200`) | Cập nhật cache `authKeys.me()` (`hasPassword: true`), toast từ BE |

---

## 6. Ánh xạ `errorCode` từ Backend → Xử lý UI trên Frontend

### 6.1 Lỗi nhận qua Query String trên `/auth/oauth/callback?status=error&intent=...&provider=...&errorCode=...`
*(Bắt buộc map từ whitelist `OAUTH_CALLBACK_ERROR_CODES` sang `auth.oauth.errors.*` — cấm render chuỗi tự do từ URL)*

| `errorCode` | Ngữ cảnh `intent` | Xử lý UI chuẩn |
| :--- | :---: | :--- |
| `oauth_access_denied` | `login` / `link` | Hiện toast nhẹ và chuyển thẳng (`replace: true`) về `/auth/login` hoặc `/account` |
| `oauth_email_already_registered` | `login` | Hiển thị `OAuthCallbackError` hướng dẫn đăng nhập bằng mật khẩu rồi liên kết Google trong `/account`, kèm nút về `/auth/login` |
| `oauth_email_not_verified` | `login` | Hiển thị `OAuthCallbackError` thông báo email chưa được xác minh |
| `oauth_invalid_state` | `login` / `link` | Hiển thị `OAuthCallbackError` phiên hết hạn/không hợp lệ kèm nút quay lại |
| `oauth_account_already_linked` | `link` | Hiển thị `OAuthCallbackError` tài khoản Google đã thuộc người dùng khác kèm nút về `/account` |
| `oauth_provider_already_linked` | `link` | Hiện toast đã liên kết trước đó và quay về `/account` |
| `user_deactivated` | `login` / `link` | Hiển thị `OAuthCallbackError` tài khoản bị vô hiệu hóa kèm nút về `/auth/login` |
| `oauth_provider_not_configured` / `oauth_unsupported_provider` / `oauth_provider_error` / mặc định | `login` / `link` | Hiển thị `OAuthCallbackError` dịch vụ xác thực tạm thời không khả dụng |

### 6.2 Lỗi JSON từ API (`exchange`, `link`, `unlink`, `set-password`, `change-password`)
- `401 invalid_oauth_exchange_code` → hiển thị `OAuthCallbackError` trên trang callback kèm nút quay về `/auth/login` (không trigger refresh token).
- `400 oauth_cannot_unlink_last_method` → hiển thị toast lỗi từ BE (kết hợp disable nút + `Tooltip` trên UI).
- `404 oauth_account_not_linked` / `409 oauth_provider_already_linked` → toast từ BE + `invalidateQueries(authKeys.oauthAccounts())`.
- `400 password_not_set` / `400 password_already_set` → toast từ BE + `invalidateQueries(authKeys.me())` để đồng bộ loại form mật khẩu.
- `403 csrf_validation_failed` / `429 too_many_requests` / `503 oauth_provider_not_configured` → toast từ BE, mở lại nút thao tác sạch sẽ.

---

## 7. Tài liệu liên quan

- [AGENTS.md](../../../AGENTS.md) · [DESIGN.md](../../../DESIGN.md)
- [Tổng quan Module Auth nền tảng](../overview.md)
- [Phase 1 — Nền tảng OAuth FE & TanStack Query](./phase-1.md)
- [Phase 2 — Route & Trang `/auth/oauth/callback`](./phase-2.md)
- [Phase 3 — Tích hợp Đăng nhập / Đăng ký Google](./phase-3.md)
- [Phase 4 — Trang Hồ sơ `/account`: Liên kết Google & Thiết lập mật khẩu](./phase-4.md)
- [Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & E2E Google](./phase-5.md)
- [Tài liệu tích hợp GitHub OAuth FE](../github/overview.md)
