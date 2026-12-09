# Danh sách đầu việc cần sửa — Luồng Access Token & Refresh Token (FE & BE)

- **Trạng thái:** `[ ]` Đang thực hiện (đã hoàn thành toàn bộ mục FE Giai đoạn A & B, BE mục 3 & 11; còn lại BE mục 5, 12, 13 và Giai đoạn C tùy chọn)
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)
- **Phạm vi:** Rà soát và khắc phục các lỗi logic, race condition và thiếu sót bảo mật trên cả `react-project-base` (FE) và `nest-base` (BE) liên quan đến luồng cấp phát, làm mới (`refresh`), thu hồi (`logout`) và hết hạn phiên đăng nhập.

---

## 1. Bảng tóm tắt ưu tiên & phạm vi ảnh hưởng

| STT | Vấn đề | Mức độ | Phía cần sửa | Trạng thái | Ghi chú contract API |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | Lỗi mạng / timeout / `5xx` / `429` khi refresh làm xóa sạch token & buộc logout | Cao | **FE** | `[x]` | Không đổi |
| 2 | Race condition đa tab kích hoạt nhầm `reuse_detected` → đá văng toàn bộ phiên | Cao | **FE** (chính) | `[x]` | Không đổi |
| 3 | `POST /auth/logout` khi access token hết hạn làm rò rỉ refresh token mới trong DB | Cao | **FE + BE** | `[x]` | Giữ nguyên URL, body, `204` |
| 4 | Race condition giữa request refresh đang bay với thao tác Logout / Login tài khoản mới | Cao | **FE** | `[x]` | Không đổi |
| 5 | Kiểm tra `revokedAt` trước `user.isActive` khi refresh làm mất mã `403 user_deactivated` | Cao | **BE** | `[ ]` | Khớp sẵn code FE |
| 6 | TanStack Query `retry: 1` retry lại cả lỗi `401` / `403` | Trung bình | **FE** | `[x]` | Không đổi |
| 7 | Chống gọi lặp `notifySessionExpired` khi nhiều request song song trả `403 user_deactivated` | Trung bình | **FE** | `[x]` | Không đổi |
| 8 | Refresh thừa khi request ban đầu không có header `Authorization` | Trung bình | **FE** | `[x]` | Không đổi |
| 9 | Làm sạch `refreshAuthTokens` & không gắn `Authorization` cũ lên public auth endpoints | Trung bình | **FE** | `[x]` | Không đổi |
| 10 | Chuẩn hóa `isApiErrorResponse` không reject lỗi khi `details` có dạng object khác `Record<string, string[]>` | Thấp | **FE** | `[x]` | Khớp `HttpErrorResponseDto` BE |
| 11 | Vô hiệu hóa ngay access token cũ khi `changePassword` / `logoutAll` / admin reset password (+ phân biệt `replacedByTokenId`) | Trung bình | **BE** | `[x]` | Vẫn trả `401 unauthorized` |
| 12 | Bổ sung header `Cache-Control: no-store` cho các endpoint `/api/v1/auth/*` | Thấp | **BE** | `[ ]` | Không đổi |
| 13 | Siết regex `JWT_EXPIRES_IN_PATTERN` (cấm chuỗi thuần số thiếu đơn vị thời gian) | Thấp | **BE** | `[ ]` | Không đổi |
| 14 | Kết nối listener hết phiên, Route Guard & tích hợp API vào trang Login/Register | Bắt buộc | **FE** (Phase 2 & 3) | `[x]` | Không đổi |

> **Khuyến nghị lộ trình triển khai (có thể làm cuốn chiếu, không cần sửa hết ngay lập tức):**
> - **Giai đoạn A (Làm ngay khi ghép Login/Register — Phase 2 & 3):** Giữ sạch ranh giới UI (component không chạm `localStorage`/token trực tiếp); ưu tiên sửa nhanh các mục 1, 3 (FE), 6 để tránh lỗi khó chịu khi test.
> - **Giai đoạn B (Hardening luồng hiện tại — làm bất kỳ lúc nào sau đó):** Hoàn thiện các mục FE còn lại (2, 4, 7–10) và toàn bộ mục BE (3, 5, 11–13). Không phá vỡ API contract hay UI đã ghép.
> - **Giai đoạn C (Nâng cấp bảo mật dài hạn — tùy chọn):** Chuyển `refreshToken` từ `localStorage` sang `HttpOnly Cookie` và giữ `accessToken` trong RAM (chi tiết tại mục 4).

---

## 2. Đầu việc cần sửa ở Frontend (`react-project-base`)

### 2.1. Mức độ Cao (Bắt buộc sửa trước khi ghép vào App)

- [x] **Chỉ xóa phiên khi server xác nhận từ chối xác thực trong luồng refresh** (`src/lib/http-client.ts`)
  - *Đã làm:* Tách `isAuthRejectionError(error)`: chỉ gọi `notifySessionExpired(...)` khi nhận HTTP `401`, `403 user_deactivated`, hoặc `400`/`422`; lỗi mạng, timeout, `429`, `5xx` chỉ `throw` và giữ nguyên token.

- [x] **Đồng bộ Refresh & Logout xuyên tab (Multi-tab Synchronization)** (`src/lib/http-client.ts`, `src/lib/auth-token.ts`, `src/providers/auth.tsx`)
  - *Đã làm:* Dùng `runWithCrossTabRefreshLock` (`navigator.locks.request`), đọc lại token sau khi nhận lock để tái sử dụng token nếu tab khác đã rotate, và lắng nghe sự kiện `storage` qua `subscribeAuthTokenStorageChanges` trong `AuthProvider`.

- [x] **Loại trừ `POST /auth/logout` khỏi Response Interceptor refresh** (`src/constants/api.constant.ts`)
  - *Đã làm:* Đưa `API_ENDPOINTS.AUTH.LOGOUT` vào `AUTH_PUBLIC_ENDPOINTS` và `AUTH_REFRESH_EXCLUDED_ENDPOINTS` (đồng bộ với BE dùng `JwtRefreshGuard`).

- [x] **Chống Race Condition giữa Refresh đang chạy với Logout / Login tài khoản mới** (`src/lib/http-client.ts`, `src/services/auth/auth.mutations.ts`, `src/providers/auth.tsx`)
  - *Đã làm:* Dùng cơ chế `authSessionEpoch` + `bumpAuthSessionEpoch()` kiểm tra trước khi lưu token mới hoặc bắn `notifySessionExpired`.

### 2.2. Mức độ Trung bình / Nhỏ

- [x] **Không retry lỗi `4xx` (đặc biệt `401`, `403`, `404`, `422`) trong TanStack Query** (`src/lib/query-client.ts`)
  - *Đã làm:* Chuyển `retry` sang `shouldRetryQuery` kết hợp `NON_RETRYABLE_STATUS_CODES` (`400`, `401`, `403`, `404`, `409`, `422`).

- [x] **Chống gọi lặp `notifySessionExpired` khi nhiều request song song trả `403 user_deactivated`** (`src/lib/http-client.ts`)
  - *Đã làm:* Kiểm tra `hadTokens = hasStoredTokens()` trước khi clear và chỉ bắn `authSessionExpiredListener` khi `hadTokens` là `true`.

- [x] **Tái sử dụng access token mới kể cả khi request ban đầu gửi đi thiếu header `Authorization`** (`src/lib/http-client.ts`)
  - *Đã làm:* So sánh `currentAccessToken !== null && requestAuthHeader !== Bearer ${currentAccessToken}` để retry ngay bằng token mới mà không gọi refresh thừa.

- [x] **Làm sạch request interceptor & chuẩn hóa đường dẫn endpoint** (`src/lib/http-client.ts`)
  - *Đã làm:* Request interceptor bỏ qua `AUTH_PUBLIC_ENDPOINTS` (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`) và chuẩn hóa path qua `normalizeEndpointPath` dùng `new URL(...)`.

- [x] **Nới lỏng kiểm tra `details` trong `isApiErrorResponse`** (`src/lib/api-error.ts`)
  - *Đã làm:* Không ép `details` phải là `Record<string, string[]>` ở tầng `isApiErrorResponse` và tách riêng helper `getValidationErrorDetails(apiError)` cho lỗi `422`.

### 2.3. Tích hợp vào App / UI (thuộc Phase 2 & Phase 3)

- [x] **Đăng ký `registerAuthSessionExpiredListener`** trong `src/providers/auth.tsx` (xóa cache, `dispatch(sessionCleared())`, thông báo toast và điều hướng qua `ProtectedRoute`).
- [x] **Tạo `ProtectedRoute` / `GuestRoute`** trong `src/components/auth/` và áp dụng trong `src/app.tsx` (xem chi tiết [Phase 2](./phase-2.md)).
- [x] **Ghép `useLoginMutation` và `useRegisterMutation`** vào `src/pages/auth/login.tsx` và `src/pages/auth/register.tsx` qua `useLoginForm` / `useRegisterForm` (xem chi tiết [Phase 3](./phase-3.md)).

---

## 3. Đầu việc cần sửa ở Backend (`nest-base`)

### 3.1. Mức độ Cao

- [x] **Cho phép `POST /api/v1/auth/logout` thu hồi refresh token ngay cả khi access token đã hết hạn** (`src/modules/auth/auth.controller.ts`, `src/modules/auth/auth.service.ts`)
  - *Đã làm:* Gắn `@Public()`, `@Throttle({ default: AUTH_LOGOUT_THROTTLE })`, `@UseGuards(JwtRefreshGuard)` và cập nhật `AuthService.logout(verifiedToken)` thu hồi atomic theo `tokenId`, `userId`, `tokenHash`.

- [ ] **Kiểm tra trạng thái `user.isActive` trước `tokenRecord.revokedAt` trong `executeRefreshRotation`** (`src/modules/auth/auth.service.ts`)
  - *Hiện trạng:* Khi admin vô hiệu hóa tài khoản (`UserService.update` set `isActive = false`), toàn bộ refresh token bị revoke ngay. Khi FE gọi `/auth/refresh`, `if (tokenRecord.revokedAt !== null)` vẫn chạy trước `manager.findOne(User)`, dẫn tới trả `401 invalid_refresh_token` thay vì `403 user_deactivated`.
  - *Cần sửa:* Truy vấn `user` trước (sau khi đã xác thực `tokenRecord` tồn tại, đúng `userId` và khớp `tokenHash`). Nếu `!user` → `invalid`; nếu `!user.isActive` → revoke (nếu chưa revoke) và trả `{ status: 'deactivated' }` (`403 user_deactivated`); sau đó mới kiểm tra `tokenRecord.revokedAt !== null`.

### 3.2. Mức độ Trung bình / Nhỏ

- [x] **Vô hiệu hóa ngay Access Token cũ khi đổi mật khẩu, `logout-all` hoặc admin reset mật khẩu** (`src/common/entity/user.entity.ts`, `src/common/entity/refresh-token.entity.ts`, `src/common/strategy/jwt-access.strategy.ts`, `src/modules/auth/auth.service.ts`, `src/modules/user/user.service.ts`, kèm 2 migrations)
  - *Đã làm:*
    - Thêm cột `users.tokenVersion` (`int`, default `0`, migration `AddUserTokenVersion1796824920000`), nhúng vào `JwtAccessPayload` và kiểm tra trong `JwtAccessStrategy.validate` (lệch → `401 unauthorized`).
    - Tăng `tokenVersion` nguyên tử (`manager.increment`) cùng transaction với thu hồi `refresh_tokens` khi `logoutAll`, `changePassword`, `reuse_detected` và admin đổi mật khẩu / khóa user.
    - Thêm cột `refresh_tokens.replacedByTokenId` (migration `AddRefreshTokenReplacedBy1796825980000`) để chỉ kích hoạt `reuse_detected` khi token **đã xoay vòng** bị tái sử dụng, tránh thiết bị cũ gọi refresh sau `logout-all` gây tăng `tokenVersion` lần 2 và đá nhầm phiên mới.

- [ ] **Áp dụng `Cache-Control: no-store` cho các endpoint `/api/v1/auth/*`** (`src/app.module.ts` hoặc `src/main.ts`)
  - *Hiện trạng:* `noStoreCacheMiddleware` mới chỉ gắn cho `SWAGGER_NO_CACHE_PATHS`.
  - *Cần sửa:* Gắn `noStoreCacheMiddleware` cho toàn bộ `AuthController` (hoặc route prefix `/api/v1/auth/*`) nhằm ngăn proxy/trình duyệt lưu cache response chứa token (theo RFC 6749).

- [ ] **Siết regex `JWT_EXPIRES_IN_PATTERN` bắt buộc có đơn vị thời gian** (`src/common/constant/auth.constant.ts`)
  - *Hiện trạng:* Pattern hiện cho phép chuỗi số thuần (vd `"900"`), nhưng `@nestjs/jwt` / `ms` hiểu chuỗi số không đơn vị là **milliseconds** (`0.9s`) thay vì giây.
  - *Cần sửa:* Bỏ dấu `?` ở nhóm đơn vị thời gian để bắt buộc khai báo rõ đơn vị (vd `"15m"`, `"7d"`, `"900s"`).

---

## 4. Kế hoạch nâng cấp bảo mật dài hạn (`localStorage` → `HttpOnly Cookie` + `accessToken` in-memory)

### 4.1. Khi nào nên nâng cấp?
- **Giữ mô hình hiện tại (`localStorage` + JSON body):** Phù hợp trong giai đoạn dựng base, phát triển tính năng nhanh, hoặc khi BE phục vụ chung Web SPA + Mobile/Native app (khác domain). Bắt buộc kiểm soát chặt XSS/CSP (không dùng `dangerouslySetInnerHTML`, sanitize input, cấu hình CSP).
- **Chuyển sang `HttpOnly Cookie`:** Khuyến nghị trước khi go-live production nếu ứng dụng là Web SPA triển khai **cùng site** (ví dụ `app.domain.com` & `api.domain.com` hoặc đi qua chung reverse proxy `/api`), nhằm ngăn mã độc XSS đánh cắp `refreshToken` sống dài ngày (`7d`).

### 4.2. Quy ước giữ sạch từ bây giờ để sau này migrate KHÔNG phải sửa UI
Khi ghép Login/Register và Phase 2–4 ở hiện tại, tuân thủ 4 nguyên tắc sau để mọi trang UI (`login.tsx`, `register.tsx`, `account.tsx`, `menu-user-info.tsx`...) không bị ảnh hưởng về sau:
- [x] **Component/Page tuyệt đối không đọc/ghi `localStorage` hay gọi `getAccessToken()`/`getRefreshToken()` trực tiếp** — chỉ tương tác qua `useAuth()` và các mutation hooks (`useLoginMutation`, `useRegisterMutation`, `useLogoutMutation`, `useLogoutAllMutation`, `useChangePasswordMutation`).
- [x] **Không bắt UI truyền `{ refreshToken }` khi gọi `logout()`:** `useAuth().logout()` tự đọc `refreshToken` và xử lý payload.
- [ ] **Tách trạng thái khởi tạo phiên (`checking`) trong tầng Auth/Guard:** Hiện `auth.slice.ts` dùng boolean `isAuthenticated` (chỉ cần nâng cấp khi bắt đầu Giai đoạn C sang silent refresh).
- [x] **Gom toàn bộ cơ chế lưu token trong `src/lib/auth-token.ts` và cơ chế refresh trong `src/lib/http-client.ts`** — các file còn lại chỉ gọi qua interface của 2 module này.

### 4.3. Checklist chuyển đổi sang `HttpOnly Cookie` (Giai đoạn C — làm trong tương lai)

#### Phía Backend (`nest-base`)
- [ ] **Cài `cookie-parser` và đăng ký middleware** trong `src/main.ts`; khai báo hằng số tên cookie & tùy chọn bảo mật (`httpOnly: true`, `secure: isProduction`, `sameSite: 'lax'` hoặc `'strict'`, `path: '/api/v1/auth'`) trong `src/common/constant/auth.constant.ts`.
- [ ] **Siết CORS chặt cho credentials:** Không dùng wildcard `*` ở production khi `credentials: true`; chỉ định rõ danh sách `CORS_ORIGINS` hợp lệ.
- [ ] **Phát hành & xóa cookie tại `AuthController`:**
  - `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`: set `refreshToken` qua `response.cookie(...)` với `maxAge` khớp `expiresAt`, và loại bỏ `refreshToken` khỏi JSON response body (chỉ trả `accessToken` + `user` hoặc `accessToken`).
  - `POST /auth/logout`, `POST /auth/logout-all`, `PATCH /auth/change-password`: gọi `response.clearCookie(...)` với đúng `path` / `sameSite` / `secure`.
- [ ] **Cập nhật `JwtRefreshStrategy`:** Đổi extractor từ `ExtractJwt.fromBodyField('refreshToken')` sang đọc từ `request.cookies[REFRESH_TOKEN_COOKIE_NAME]`. (Nếu vẫn cần hỗ trợ Mobile App song song, có thể tách mode theo client header hoặc giữ fallback có kiểm soát).
- [ ] **Bổ sung chống CSRF cho các endpoint đọc cookie (`/auth/refresh`, `/auth/logout`):**
  - Tối thiểu kiểm tra header `Origin` / `Referer` khớp `CORS_ORIGINS` kết hợp `SameSite=Lax`/`Strict` và bắt buộc custom header (ví dụ `X-Requested-With`) hoặc Double-Submit CSRF token.
- [ ] **Cập nhật Swagger & tài liệu BE (`nest-base/docs/auth/`):** Ghi rõ cơ chế cookie auth và bỏ `RefreshTokenDto` khỏi body của `refresh` / `logout`.

#### Phía Frontend (`react-project-base`)
- [ ] **Chuyển `accessToken` sang lưu trong bộ nhớ RAM (in-memory)** tại `src/lib/auth-token.ts`: bỏ hoàn toàn lưu `accessToken` và `refreshToken` vào `localStorage`.
- [ ] **Bật `withCredentials: true`** cho `refreshHttpClient` (và các request tới `/auth/login`, `/auth/register`, `/auth/logout`, `/auth/logout-all`, `/auth/change-password` trên `httpClient`) tại `src/lib/http-client.ts`; gửi body rỗng cho `POST /auth/refresh` và `POST /auth/logout`.
- [ ] **Bổ sung bước Silent Refresh khi khởi động App (F5 / Reload):**
  - Vì JS không đọc được `HttpOnly cookie` và RAM bị xóa sau F5, app cần gọi 1 lần silent refresh (`POST /auth/refresh`) ở tầng bootstrap (`AuthInitializer` / `useAuth`) trong trạng thái `checking` để lấy lại `accessToken` mới trước khi render route.
  - Nếu silent refresh trả `401` (khách chưa đăng nhập) → chuyển sang trạng thái `unauthenticated` êm ái, **không** hiển thị toast báo lỗi hết phiên.
- [ ] **Đổi đồng bộ đa tab sang `BroadcastChannel` + `navigator.locks`:**
  - Vì thay đổi cookie không kích hoạt sự kiện `storage`, dùng `BroadcastChannel('auth-session')` để phát tín hiệu `LOGIN`, `LOGOUT`, `TOKEN_REFRESHED` (gửi kèm `accessToken` mới cho các tab cùng origin nếu muốn tránh F5 refresh thừa) và giữ `navigator.locks` chống 2 tab cùng F5 bắn trùng `POST /auth/refresh`.
- [ ] **Cấu hình dev proxy & triển khai cùng site:**
  - Local dev: cấu hình `server.proxy` trong `vite.config.ts` (ví dụ `/api` → `http://localhost:3000`) để trình duyệt coi là same-origin, tránh lỗi `SameSite`/`Secure` ở local.
  - Production: đặt FE và BE cùng root domain (vd `app.example.com` và `api.example.com`) hoặc chung reverse proxy Nginx dưới `/api`.

---

## 5. Tiêu chí kiểm chứng sau khi sửa

### 5.1. Kiểm chứng luồng hiện tại (sau Giai đoạn A & B)
- [ ] Mở **2–3 tab** cùng đăng nhập, để access token hết hạn rồi thao tác đồng thời trên các tab → chỉ phát **1** request `POST /auth/refresh`, các tab đều tiếp tục hoạt động bình thường, **không** bị `reuse_detected` đá văng phiên.
- [ ] Tắt mạng hoặc giả lập BE trả `503` / `429` khi đang refresh → FE báo lỗi nhưng **giữ nguyên** `refreshToken` trong `localStorage`; khi có mạng lại thì refresh thành công bình thường.
- [ ] Để access token hết hạn rồi bấm **Đăng xuất** → `POST /auth/logout` trả `204`, bản ghi refresh token trong DB được đánh dấu `revokedAt`, **không** sinh thêm bản ghi refresh token mới còn sống.
- [ ] Giả lập refresh đang chậm 3 giây rồi bấm Logout hoặc Login tài khoản khác → khi request refresh cũ hoàn tất (thành công hoặc lỗi), token và cache của phiên hiện tại không bị ghi đè hay xóa nhầm.
- [ ] Admin khóa tài khoản (`isActive = false`), phía user để access token hết hạn rồi kích hoạt refresh → BE trả `403 user_deactivated`, FE hiển thị đúng thông báo tài khoản bị vô hiệu hóa và đăng xuất sạch sẽ.
- [x] Người dùng gọi `change-password` hoặc `logout-all` → access token cũ bị từ chối `401` ngay lập tức ở request kế tiếp (không còn dùng được tới hết `15m`) và thiết bị cũ gọi refresh sau `logout-all` không làm tăng kép `tokenVersion` hay đá phiên mới trên thiết bị khác.
- [ ] Đăng xuất ở Tab 1 → Tab 2 tự động đồng bộ chuyển về `/auth/login` và dọn sạch cache TanStack Query.

### 5.2. Kiểm chứng bổ sung nếu triển khai Giai đoạn C (`HttpOnly Cookie`)
- [ ] Kiểm tra DevTools → Application → Local Storage hoàn toàn **không chứa** `accessToken` hay `refreshToken`; cookie refresh có đủ cờ `HttpOnly`, `SameSite`, và `Secure` (trên HTTPS/prod).
- [ ] Reload (`F5`) khi đang đăng nhập → app hiện loading ngắn, gọi silent refresh 1 lần thành công và giữ nguyên trang hiện tại; mở trang `/auth/login` khi chưa đăng nhập **không** hiện toast lỗi hết phiên.
- [ ] Mở 2 tab và F5 đồng thời → chỉ có 1 request `POST /auth/refresh`, không dính `reuse_detected`.
- [ ] Gửi request `POST /auth/refresh` hoặc `POST /auth/logout` từ origin lạ (CSRF test) → bị BE từ chối.
