# Tài liệu Tổng quan & Kế hoạch Triển khai GitHub OAuth 2.0 — `react-project-base` (FE)

Tài liệu tổng hợp kiến trúc Frontend, hợp đồng API kết nối với `nest-base` và **theo dõi tiến độ triển khai theo từng Phase** cho tính năng **Đăng nhập / Đăng ký bằng GitHub** và **Liên kết / Hủy liên kết GitHub** trên Frontend.

Quy ước trạng thái:
- `[x]` — Đã hoàn thành và kiểm chứng
- `[ ]` — Chưa thực hiện

> **Điều kiện tiên quyết:** Tái sử dụng 100% lớp nền tảng OAuth đa nhà cung cấp đã xây dựng trong [docs/auth/google/overview.md](../google/overview.md) (`OAuthProvider`, `src/lib/oauth.ts` Single-Flight Exchange, route & trang `/auth/oauth/callback`, `AuthSocialSection`, `AccountConnectedAccountsCard`, `AccountSetPasswordCard`, và toàn bộ whitelist `errorCode` → i18n).

Liên kết liên quan:
- Tài liệu nền tảng Module Auth FE: [docs/auth/overview.md](../overview.md)
- Tài liệu Google OAuth & nền tảng OAuth chung FE: [docs/auth/google/overview.md](../google/overview.md)

---

## 1. Tổng quan tiến độ các Phase

### Hạ tầng sẵn có cho GitHub trên FE
- [x] Khung nút `src/components/auth/github-auth-button.tsx`, icon đơn sắc `public/icon/github.svg` (`isMonochromeIcon`), và hook placeholder `src/hooks/auth/use-github-auth.ts`
- [x] Mục GitHub trong `CONNECTED_ACCOUNT_ITEMS` (`src/constants/account.constant.ts`) và `AUTH_SOCIAL_ICONS.GITHUB` (`src/constants/auth.constant.ts`)
- [x] Chuỗi dịch nhãn nút sẵn có trong `src/locales/{en,vi}/auth.json` (`social.githubLogin`, `social.githubRegister`)

### Danh sách các Phase triển khai
- [x] [Phase 1 — Tích hợp Đăng nhập / Đăng ký GitHub trên `/auth/login` và `/auth/register`](./phase-1.md)
- [ ] [Phase 2 — Liên kết & Hủy liên kết GitHub trên `/account` (Hỗ trợ đa Provider Google + GitHub)](./phase-2.md)
- [ ] [Phase 3 — Kiểm chứng Theme (Icon đơn sắc), i18n (`en` / `vi`) & End-to-End GitHub (FE ↔ BE)](./phase-3.md)

---

## 2. Chi tiết nhanh các phần việc theo từng Phase

### Phase 1 — Tích hợp Đăng nhập / Đăng ký GitHub ([chi tiết](./phase-1.md))
- [x] Nâng cấp `src/hooks/auth/use-github-auth.ts` gọi `startOAuthLogin(OAuthProvider.GITHUB)` từ `src/lib/oauth.ts`, kèm trạng thái `isRedirecting` có tự reset trên sự kiện `pageshow` (bfcache)
- [x] Cập nhật `src/components/auth/github-auth-button.tsx` hỗ trợ prop `loading` & khóa thao tác khi đang redirect (giữ nguyên `isMonochromeIcon`)
- [x] Kích hoạt hiển thị `<GithubAuthButton>` trong `src/pages/auth/components/auth-social-section.tsx` khi `enabledProviders.includes(OAuthProvider.GITHUB)` và khóa đồng bộ cả 2 nút khi một trong hai đang redirect

### Phase 2 — Liên kết & Hủy liên kết GitHub trên `/account` ([chi tiết](./phase-2.md))
- [ ] Xác minh dòng GitHub trong `AccountConnectedAccountsCard` & `AccountConnectedAccountItem` hoạt động trọn vẹn với `POST /auth/oauth/github/link`, `DELETE /auth/oauth/github` và `GET /auth/oauth/accounts`
- [ ] Xử lý trường hợp tài khoản GitHub liên kết có `providerEmail === null` (hiển thị nhãn `connected.connected` + ngày liên kết gọn gàng thay vì chuỗi rỗng)
- [ ] Kiểm chứng logic `canUnlink = hasPassword || connectedAccounts.length > 1` khi người dùng OAuth-only liên kết đồng thời cả Google và GitHub

### Phase 3 — Kiểm chứng Theme, i18n & End-to-End GitHub ([chi tiết](./phase-3.md))
- [ ] Rà soát đồng bộ i18n (`en` / `vi`) cho tên provider `GitHub` trong toast `linkSuccess` / `unlinkSuccess`, `ConfirmModal` hủy liên kết và toàn bộ lỗi callback (`oauth_email_not_verified`, `oauth_email_already_registered`, `oauth_access_denied`...)
- [ ] Kiểm chứng tương phản của icon GitHub đơn sắc (`isMonochrome`) trên cả Light Mode, Dark Mode và 8 màu `colorPrimary`
- [ ] Chạy `yarn lint`, `yarn build` và kiểm thử End-to-End GitHub (gồm tài khoản ẩn email public & kịch bản gộp chung với Google)

---

## 3. Luồng tương tác GitHub OAuth (FE ↔ BE)

```mermaid
sequenceDiagram
  autonumber
  actor User as Người dùng
  participant FE as react-project-base (SPA)
  participant BE as nest-base (/api/v1/auth/oauth)
  participant GitHub as GitHub OAuth

  rect rgb(240, 247, 255)
    Note over User,GitHub: Luồng 1 — Đăng nhập / Đăng ký GitHub (LoginPage / RegisterPage)
    User->>FE: Bấm "Đăng nhập bằng GitHub"
    FE->>BE: window.location.assign(ENV.API_BASE_URL + '/auth/oauth/github')
    BE-->>FE: 302 → GitHub Authorize (Set-Cookie: oauth_state)
    User->>GitHub: Cấp quyền (read:user, user:email)
    GitHub-->>BE: 302 → /api/v1/auth/oauth/github/callback?code=...&state=...
    BE-->>FE: 302 → /auth/oauth/callback?intent=login&provider=github&code=oneTimeCode
    FE->>BE: POST /auth/oauth/exchange { code } (Single-Flight, withCredentials, X-Requested-With)
    BE-->>FE: 200 OK { accessToken, user } + Set-Cookie: refresh_token (HttpOnly)
    FE->>FE: persistAuthenticatedSession() → RAM + QueryCache + Redux + BroadcastChannel
    FE->>User: Toast thành công & navigate('/', { replace: true })
  end

  rect rgb(243, 250, 244)
    Note over User,GitHub: Luồng 2 — Liên kết GitHub (/account)
    User->>FE: Bấm "Liên kết" GitHub tại AccountConnectedAccountsCard
    FE->>BE: POST /auth/oauth/github/link (Authorization: Bearer accessToken)
    BE-->>FE: 200 OK { authorizationUrl } + Set-Cookie: oauth_state (intent: 'link')
    FE->>GitHub: window.location.assign(authorizationUrl)
    GitHub-->>BE: 302 → /api/v1/auth/oauth/github/callback?code=...&state=...
    BE-->>FE: 302 → /auth/oauth/callback?intent=link&provider=github&status=linked
    FE->>FE: invalidateQueries(oauthAccounts, me) + Toast liên kết thành công
    FE->>User: navigate('/account', { replace: true })
  end
```

---

## 4. Hợp đồng API kết nối Backend cho GitHub

| Nhóm | Method | Endpoint | Auth | Hành động FE |
| :--- | :--- | :--- | :---: | :--- |
| Cấu hình | `GET` | `/auth/oauth/providers` | Public | Kiểm tra `'github'` có trong `providers` để bật nút trên Login/Register và Account |
| Đăng nhập | `GET` | `/auth/oauth/github` | Public (Redirect) | Chuyển hướng toàn trang qua `startOAuthLogin(OAuthProvider.GITHUB)` |
| Đổi phiên | `POST` | `/auth/oauth/exchange` | Public + CSRF | Dùng chung trên `/auth/oauth/callback` qua `exchangeOAuthCodeSingleFlight(code)` |
| Liên kết | `GET` | `/auth/oauth/accounts` | Bearer | Đọc bản ghi có `provider === 'github'` để hiển thị `email` (có thể `null`) & `connectedAt` |
| Liên kết | `POST` | `/auth/oauth/github/link` | Bearer | Nhận `{ authorizationUrl }` rồi gọi `window.location.assign(authorizationUrl)` |
| Liên kết | `DELETE` | `/auth/oauth/github` | Bearer | Mở `ConfirmModal`, gọi hủy liên kết (`204`) và `invalidateQueries(authKeys.oauthAccounts())` |

> **Lưu ý đặc thù UI cho GitHub:**
> - **Biến môi trường FE:** Không thêm `GITHUB_CLIENT_ID` hay secret nào vào `.env` của Frontend.
> - **Icon đơn sắc:** `GithubAuthButton` và `CONNECTED_ACCOUNT_ITEMS` cho GitHub giữ `isMonochromeIcon: true` để `SocialProviderIcon` tự đổi màu sắc nét theo Light/Dark mode (tuân thủ `theming.md`).
> - **Khi `providerEmail === null` ở dòng liên kết:** Nếu tài khoản GitHub được liên kết không có email verified trả về, dòng phụ hiển thị nhãn `connected.connected` kèm ngày liên kết thay vì khoảng trắng.

---

## 5. Tài liệu liên quan

- [AGENTS.md](../../../AGENTS.md) · [DESIGN.md](../../../DESIGN.md)
- [Tổng quan Google OAuth & Hạ tầng OAuth chung FE](../google/overview.md)
- [Phase 1 — Tích hợp Đăng nhập / Đăng ký GitHub](./phase-1.md)
- [Phase 2 — Liên kết & Hủy liên kết GitHub trên `/account`](./phase-2.md)
- [Phase 3 — Kiểm chứng Theme, i18n & End-to-End GitHub](./phase-3.md)
