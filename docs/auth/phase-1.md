# Phase 1 — Nền tảng HTTP Client, Token Storage & Auth Service (`Axios` + `TanStack Query`)

- **Trạng thái:** `[x]` Đã hoàn thành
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
- [x] **Bổ sung `VITE_API_BASE_URL` vào môi trường**
  - *Đã làm:* Cập nhật `.env.example`, `.env`, bổ sung `VITE_API_BASE_URL` vào `src/vite-env.d.ts`, đọc và chuẩn hóa `ENV.API_BASE_URL` trong `src/constants/env.constant.ts` (bỏ dấu `/` thừa cuối URL).
  - *Tác dụng:* Tách cấu hình URL API theo từng môi trường `dev` / `staging` / `prod`, không hardcode host trong code.
- [x] **Khai báo hằng số API endpoints (`src/constants/api.constant.ts`)**
  - *Đã làm:* Khai báo `API_ENDPOINTS.AUTH` gồm `REGISTER`, `LOGIN`, `REFRESH`, `LOGOUT`, `LOGOUT_ALL`, `CHANGE_PASSWORD`, `ME`, cùng `HTTP_HEADER`, `HTTP_AUTH_SCHEME`, `HTTP_STATUS`, `HTTP_CLIENT_CONFIG` và `AUTH_REFRESH_EXCLUDED_ENDPOINTS`.
  - *Tác dụng:* Tránh Magic Strings ở cả tầng `auth.service.ts` lẫn Axios interceptor.
- [x] **Khai báo hằng số Query Keys (`src/constants/query-key.constant.ts`)**
  - *Đã làm:* Khai báo `QUERY_KEY_RESOURCE = { AUTH: 'auth' } as const` và `QUERY_KEY_SCOPE = { ME: 'me', LIST: 'list', DETAIL: 'detail' } as const`.
  - *Tác dụng:* Làm nền tảng Query Key Factory nhất quán cho module Auth và các module mở rộng về sau.
- [x] **Khai báo hằng số Validate & Mã lỗi Auth (`src/constants/auth-validation.constant.ts`)**
  - *Đã làm:* Đưa các hằng số khớp 100% với `nest-base` ra constant:
    - `AUTH_FIELD_LIMITS`: `EMAIL_MAX_LENGTH = 255`, `NAME_MAX_LENGTH = 100`, `PASSWORD_MIN_LENGTH = 8`, `PASSWORD_MAX_LENGTH = 72`, `PASSWORD_MAX_BYTES = 72`, `PHONE_MAX_LENGTH = 20`.
    - `AUTH_PATTERNS`: `PASSWORD_STRENGTH = /^(?!\s)(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*(?<!\s)$/`, `PHONE = /^\+?[0-9](?:[\s-]?[0-9]){6,19}$/`.
    - `AUTH_ERROR_CODES`: hằng số khớp `ServerExceptionType` của BE (`invalid_credentials`, `user_already_exists`, `user_deactivated`, `unauthorized`, `invalid_refresh_token`, `invalid_current_password`, `password_unchanged`, `request_payload_validation_error`, `too_many_requests`) dùng cho rẽ nhánh logic trên FE (như xử lý thu hồi phiên hoặc gắn lỗi đúng field).
    - `USER_GENDER_OPTIONS`: danh sách label/value tiếng Việt cho `<Select>` (`male` → Nam, `female` → Nữ, `other` → Khác).
    - `AUTH_VALIDATION_MESSAGES`: thông điệp validate form phía client bằng tiếng Việt; còn thông điệp lỗi phản hồi từ server được đọc trực tiếp từ `message` tiếng Việt do BE (`nest-base`) trả về.

### 3.2. Định nghĩa TypeScript Types
- [x] **Tạo `src/types/api.type.ts`**
  - *Đã làm:* Định nghĩa `ApiSuccessResponse<TData>`, `ApiErrorResponse`, `PaginationMeta`, `ApiPaginatedResponse<TItem>`.
- [x] **Tạo `src/types/auth.type.ts`**
  - *Đã làm:* Định nghĩa `UserGender` (`const` + `type` tương thích `erasableSyntaxOnly`), `UserProfile`, `AuthTokenPair`, `LoginResponseData`, `LoginPayload`, `RegisterPayload`, `UpdateProfilePayload`, `ChangePasswordPayload`, `RefreshTokenPayload`, `LogoutPayload`.

### 3.3. Token Storage, Chuẩn hóa Lỗi & Axios HTTP Client
- [x] **Tạo `src/lib/auth-token.ts`**
  - *Đã làm:* Khai báo `AUTH_TOKEN_STORAGE_KEYS` trong `src/constants/auth.constant.ts`; cung cấp `getAccessToken()`, `getRefreshToken()`, `hasStoredTokens()`, `setAuthTokens(tokens: AuthTokenPair)`, `clearAuthTokens()`.
  - *Lưu ý error handling:* Không nuốt lỗi trong `try / catch`, luôn ghi log ngữ cảnh và `throw` kèm `{ cause: error }`.
- [x] **Tạo `src/lib/api-error.ts`**
  - *Đã làm:* Viết type guard `isApiErrorResponse`, hàm `parseApiError(error: unknown): ApiErrorResponse | null` và `getAuthErrorMessage(error: unknown, fallbackMessage: string): string` (ưu tiên hiển thị trực tiếp `message` tiếng Việt trả về từ BE, chỉ dùng `fallbackMessage` khi không parse được hoặc rỗng).
- [x] **Tạo `src/lib/http-client.ts`**
  - *Đã làm:*
    - Khởi tạo `httpClient` và `refreshHttpClient` tách biệt để tránh vòng lặp vô hạn.
    - Request Interceptor tự động gắn `Authorization: Bearer <accessToken>`.
    - Response Interceptor hỗ trợ **Single-Flight Refresh Queue**, phát lại ngay nếu request khác vừa refresh xong trong lúc in-flight, xử lý `403 user_deactivated` và cơ chế đăng ký `registerAuthSessionExpiredListener` cho Phase 2.

### 3.4. Tầng TanStack Query Auth (`src/services/auth/`)
- [x] **Tạo `src/services/auth/auth.keys.ts`**
  - *Đã làm:* Export `authKeys = { all: [QUERY_KEY_RESOURCE.AUTH] as const, me: () => [...authKeys.all, QUERY_KEY_SCOPE.ME] as const }`.
- [x] **Tạo `src/services/auth/auth.service.ts`**
  - *Đã làm:* Khai báo đầy đủ 8 hàm gọi API có kiểu trả về tường minh (`Promise<T>`): `registerAccount`, `loginAccount`, `getCurrentUser`, `updateOwnProfile`, `changeOwnPassword`, `refreshAuthTokens`, `logoutSession`, `logoutAllSessions`.
- [x] **Tạo `src/services/auth/auth.queries.ts`**
  - *Đã làm:* Export `authMeQueryOptions(enabled = true)` dùng `queryOptions(...)` và truyền `AbortSignal`.
- [x] **Tạo `src/services/auth/auth.mutations.ts`**
  - *Đã làm:* Đóng gói 6 mutation hooks (`useLoginMutation`, `useRegisterMutation`, `useUpdateProfileMutation`, `useChangePasswordMutation`, `useLogoutMutation`, `useLogoutAllMutation`), tách sạch side-effect cache/token khỏi side-effect UI.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `.env.example` | Khai báo mẫu biến `VITE_API_BASE_URL` |
| Sửa | `src/vite-env.d.ts` | Bổ sung khai báo kiểu `VITE_API_BASE_URL` |
| Sửa | `src/constants/env.constant.ts` | Đọc và chuẩn hóa `ENV.API_BASE_URL` |
| Sửa | `src/constants/auth.constant.ts` | Bổ sung `AUTH_TOKEN_STORAGE_KEYS` |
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

## 5. Kết quả kiểm chứng

- [x] `yarn lint` (`oxlint`): `0 warnings, 0 errors` (62 files, 179 rules), không tồn tại bất kỳ `any` hay `try/catch` nuốt lỗi nào.
- [x] `yarn build` (`tsc -b && vite build`): biên dịch TypeScript & đóng gói Vite thành công không lỗi.
- [x] Đã thiết kế cơ chế Single-Flight Refresh Queue (`activeRefreshPromise`) kèm kiểm tra header cũ khi request khác vừa refresh xong để tránh kích hoạt Reuse Detection của Backend.
- [x] Toàn bộ 8 endpoint Auth đều có type request/response khớp 100% với tài liệu BE `nest-base/docs/auth/overview.md`.
