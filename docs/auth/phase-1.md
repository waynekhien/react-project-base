# Phase 1 — Nền tảng HTTP Client, Token Storage & Auth Service (`Axios` + `TanStack Query`)

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)

---

## 1. Mục tiêu

Xây dựng toàn bộ lớp hạ tầng giao tiếp Backend (`nest-base`) cho module Auth: biến môi trường API, hằng số endpoints/query keys/validation, hệ thống TypeScript types chuẩn (không `any`), module quản lý token, Axios client kèm **Single-Flight Refresh Token Queue**, và tầng TanStack Query v5 (`keys`, `service`, `queries`, `mutations`).

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [tanstack-query.md](../../.agents/rules/tanstack-query.md):
  - Bắt buộc dùng **Query Key Factory** kết hợp hằng số từ `src/constants/query-key.constant.ts`.
  - Mọi query khai báo qua `queryOptions(...)` và truyền `signal` vào Axios.
  - Không dùng `try / catch` nuốt lỗi trong `queryFn` hay `auth.service.ts`; lỗi HTTP phải nổi lên cho TanStack Query xử lý.
- Tuân thủ [AGENTS.md](../../AGENTS.md):
  - Tuyệt đối cấm `any`; mọi phản hồi lỗi Axios phải đi qua type guard với `unknown`.
  - Không viết Magic Strings (endpoints, localStorage keys, error codes, giới hạn ký tự đều tách ra `src/constants/`).
- **Chống kích hoạt Reuse Detection của Backend:**
  - Khi nhiều request song song nhận `401`, interceptor **chỉ được phát duy nhất 1 request** `POST /auth/refresh` (dùng chung 1 promise `refreshTokenPromise`) và đợi trả về cặp token mới rồi mới phát lại các request đang chờ.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Biến môi trường & Hằng số dùng chung
- [ ] **Bổ sung `VITE_API_BASE_URL` vào môi trường**
  - *Cần làm:* Cập nhật `.env.example` (hoặc tạo mới nếu chưa có) với `VITE_API_BASE_URL=http://localhost:3000/api/v1`; đọc và chuẩn hóa trong `src/constants/env.constant.ts` (bỏ dấu `/` thừa cuối URL).
  - *Tác dụng:* Tách cấu hình URL API theo từng môi trường `dev` / `staging` / `prod`, không hardcode host trong code.
- [ ] **Khai báo hằng số API endpoints (`src/constants/api.constant.ts`)**
  - *Cần làm:* Khai báo `API_ENDPOINTS.AUTH` gồm `REGISTER`, `LOGIN`, `REFRESH`, `LOGOUT`, `LOGOUT_ALL`, `CHANGE_PASSWORD`, `ME` và hằng số HTTP header (`Authorization`, `Bearer`), timeout mặc định, danh sách endpoint bỏ qua auto-refresh (`/auth/login`, `/auth/register`, `/auth/refresh`).
  - *Tác dụng:* Tránh Magic Strings ở cả tầng `auth.service.ts` lẫn Axios interceptor.
- [ ] **Khai báo hằng số Query Keys (`src/constants/query-key.constant.ts`)**
  - *Cần làm:* Khai báo `QUERY_KEY_RESOURCE = { AUTH: 'auth' } as const` và `QUERY_KEY_SCOPE = { ME: 'me', LIST: 'list', DETAIL: 'detail' } as const`.
  - *Tác dụng:* Làm nền tảng Query Key Factory nhất quán cho module Auth và các module mở rộng về sau.
- [ ] **Khai báo hằng số Validate & Mã lỗi Auth (`src/constants/auth-validation.constant.ts`)**
  - *Cần làm:* Đưa các hằng số khớp 100% với `nest-base` ra constant:
    - `AUTH_FIELD_LIMITS`: `EMAIL_MAX_LENGTH = 255`, `NAME_MAX_LENGTH = 100`, `PASSWORD_MIN_LENGTH = 8`, `PASSWORD_MAX_LENGTH = 72`, `PASSWORD_MAX_BYTES = 72`, `PHONE_MAX_LENGTH = 20`.
    - `AUTH_PATTERNS`: `PASSWORD_STRENGTH = /^(?!\s)(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*(?<!\s)$/`, `PHONE = /^\+?[0-9](?:[\s-]?[0-9]){6,19}$/`.
    - `AUTH_ERROR_CODES`: hằng số khớp `ServerExceptionType` của BE (`invalid_credentials`, `user_already_exists`, `user_deactivated`, `unauthorized`, `invalid_refresh_token`, `invalid_current_password`, `password_unchanged`, `request_payload_validation_error`, `too_many_requests`).
    - `USER_GENDER_OPTIONS`: danh sách label/value tiếng Việt cho `<Select>` (`male` → Nam, `female` → Nữ, `other` → Khác).
    - `AUTH_VALIDATION_MESSAGES` & `AUTH_SERVER_ERROR_MESSAGES`: thông điệp hiển thị thống nhất tiếng Việt.

### 3.2. Định nghĩa TypeScript Types
- [ ] **Tạo `src/types/api.type.ts`**
  - *Cần làm:* Định nghĩa `ApiSuccessResponse<TData>`, `ApiErrorResponse`, `PaginationMeta`, `ApiPaginatedResponse<TItem>`.
- [ ] **Tạo `src/types/auth.type.ts`**
  - *Cần làm:* Định nghĩa `USER_GENDER` (`as const`), `UserGender`, `UserProfile`, `AuthTokenPair`, `LoginResponseData`, `LoginPayload`, `RegisterPayload`, `UpdateProfilePayload`, `ChangePasswordPayload`, `RefreshTokenPayload`, `LogoutPayload`.

### 3.3. Token Storage, Chuẩn hóa Lỗi & Axios HTTP Client
- [ ] **Tạo `src/lib/auth-token.ts`**
  - *Cần làm:* Khai báo storage keys trong constant; cung cấp `getAccessToken()`, `getRefreshToken()`, `hasStoredTokens()`, `setAuthTokens(tokens: AuthTokenPair)`, `clearAuthTokens()`.
  - *Lưu ý error handling:* Không dùng `try / catch` rỗng hoặc nuốt lỗi; để lỗi thực tế nổi lên nếu cần hoặc xử lý kiểm tra `typeof window` rõ ràng.
- [ ] **Tạo `src/lib/api-error.ts`**
  - *Cần làm:* Viết type guard `isApiErrorResponse(value: unknown): value is ApiErrorResponse`, hàm `parseApiError(error: unknown): ApiErrorResponse | null` (dùng `axios.isAxiosError(error)`), và hàm `getAuthErrorMessage(error: unknown, fallbackMessage: string): string` ánh xạ `errorCode` sang thông điệp tiếng Việt thân thiện.
- [ ] **Tạo `src/lib/http-client.ts`**
  - *Cần làm:*
    - Khởi tạo `httpClient = axios.create({ baseURL: ENV.API_BASE_URL, timeout: ... })` và một `refreshHttpClient` riêng (không gắn response interceptor refresh để tránh vòng lặp vô hạn).
    - **Request Interceptor:** Tự động gắn `Authorization: Bearer <accessToken>` nếu có token trong `auth-token.ts`.
    - **Response Interceptor (Single-Flight Refresh Queue):**
      - Bỏ qua các request có status khác `401`, request đã đánh dấu đã retry, hoặc URL nằm trong danh sách miễn trừ (`/auth/login`, `/auth/register`, `/auth/refresh`).
      - Dùng biến `activeRefreshPromise: Promise<AuthTokenPair> | null` ở module scope: nếu đã có promise đang chạy thì chờ chung promise đó; nếu chưa thì gọi `POST /auth/refresh` kèm `refreshToken` hiện tại.
      - Khi refresh thành công: gọi `setAuthTokens(newTokens)`, gắn header `Authorization` mới và gửi lại request gốc.
      - Khi refresh thất bại hoặc gặp `403 user_deactivated` trong phiên đang đăng nhập: gọi `clearAuthTokens()`, phát callback `onAuthSessionExpired` (được đăng ký ở Phase 2) và `throw` lại lỗi gốc (`Promise.reject(error)`).

### 3.4. Tầng TanStack Query Auth (`src/services/auth/`)
- [ ] **Tạo `src/services/auth/auth.keys.ts`**
  - *Cần làm:* Export `authKeys = { all: [QUERY_KEY_RESOURCE.AUTH] as const, me: () => [...authKeys.all, QUERY_KEY_SCOPE.ME] as const }`.
- [ ] **Tạo `src/services/auth/auth.service.ts`**
  - *Cần làm:* Khai báo đầy đủ 8 hàm gọi API có kiểu trả về tường minh (`Promise<T>`):
    - `registerAccount(payload: RegisterPayload): Promise<LoginResponseData>`
    - `loginAccount(payload: LoginPayload): Promise<LoginResponseData>`
    - `getCurrentUser(signal?: AbortSignal): Promise<UserProfile>`
    - `updateOwnProfile(payload: UpdateProfilePayload): Promise<UserProfile>`
    - `changeOwnPassword(payload: ChangePasswordPayload): Promise<void>`
    - `refreshAuthTokens(payload: RefreshTokenPayload): Promise<AuthTokenPair>`
    - `logoutSession(payload: LogoutPayload): Promise<void>`
    - `logoutAllSessions(): Promise<void>`
- [ ] **Tạo `src/services/auth/auth.queries.ts`**
  - *Cần làm:* Export `authMeQueryOptions(enabled = true)` dùng `queryOptions({ queryKey: authKeys.me(), queryFn: ({ signal }) => getCurrentUser(signal), enabled, retry: false })`.
- [ ] **Tạo `src/services/auth/auth.mutations.ts`**
  - *Cần làm:* Đóng gói các custom hook mutation (chỉ xử lý cache & token side-effect bên trong mutation; giữ UI side-effect như toast/navigate cho component caller):
    - `useLoginMutation()`
    - `useRegisterMutation()`
    - `useUpdateProfileMutation()`
    - `useChangePasswordMutation()`
    - `useLogoutMutation()`
    - `useLogoutAllMutation()`

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa / Mới | `.env.example` | Khai báo mẫu biến `VITE_API_BASE_URL` |
| Sửa | `src/constants/env.constant.ts` | Đọc và chuẩn hóa `ENV.API_BASE_URL` |
| Mới | `src/constants/api.constant.ts` | Đường dẫn endpoint `/auth/*` và cấu hình HTTP |
| Mới | `src/constants/query-key.constant.ts` | Hằng số resource & scope cho Query Key Factory |
| Mới | `src/constants/auth-validation.constant.ts` | Giới hạn field, regex, `errorCode`, options `gender` & thông báo lỗi |
| Mới | `src/types/api.type.ts` | Generic response & error wrapper types |
| Mới | `src/types/auth.type.ts` | `UserGender`, `UserProfile`, payloads & token pair types |
| Mới | `src/lib/auth-token.ts` | Lưu trữ và truy xuất `accessToken` / `refreshToken` |
| Mới | `src/lib/api-error.ts` | Type guard và chuẩn hóa lỗi từ Axios (`unknown`) |
| Mới | `src/lib/http-client.ts` | Axios instance kèm Bearer interceptor & Single-Flight Refresh Queue |
| Mới | `src/services/auth/auth.keys.ts` | Query Key Factory cho Auth |
| Mới | `src/services/auth/auth.service.ts` | Tầng gọi 8 endpoint `/api/v1/auth/*` |
| Mới | `src/services/auth/auth.queries.ts` | `authMeQueryOptions` với `queryOptions` và `AbortSignal` |
| Mới | `src/services/auth/auth.mutations.ts` | Các custom hooks mutation cho Auth & Account |

---

## 5. Tiêu chí kiểm chứng (Acceptance Criteria)

- [ ] `yarn lint` (`oxlint`): `0 warnings, 0 errors`, không tồn tại bất kỳ `any` hay `try/catch` nuốt lỗi nào.
- [ ] `yarn build` (`tsc -b && vite build`): biên dịch TypeScript thành công không lỗi.
- [ ] Kiểm tra logic Single-Flight Refresh: khi có 2+ request `401` đồng thời, `http-client.ts` chỉ thực thi đúng 1 request `POST /auth/refresh` rồi replay toàn bộ các request chờ bằng token mới.
- [ ] Toàn bộ 8 endpoint Auth đều có type request/response khớp 100% với tài liệu BE `nest-base/docs/auth/overview.md`.
