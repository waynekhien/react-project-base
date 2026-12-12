# Phase 4 — Đa ngôn ngữ hóa Zod v4 Schemas, Layout, Feedback & Toàn bộ Pages (`Auth`, `Account`, `Settings`, `Home`, `404`)

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Chuyển đổi toàn bộ văn bản người dùng nhìn thấy trên FE sang sử dụng `useTranslation(...)` với strict TypeScript keys, bao gồm các **Zod v4 validation schemas động**, các mảng cấu hình tĩnh (`ProLayout` menu, `MenuSearchDialog`, `Gender`, `ErrorState`, `Settings options`), tiêu đề tab trình duyệt (`document.title`) và toàn bộ các trang/component.

---

## 2. Rủi ro đã xử lý triệt để trong Phase 4

1. **Zod v4 Schema tĩnh không tự đổi ngôn ngữ:**
   - Đã chuyển toàn bộ `loginSchema`, `registerSchema`, `forgotPasswordSchema`, `updateProfileSchema`, `changePasswordSchema` thành factory functions `create*Schema(t)` memoized theo `t` (`TFunction<'validation'>`), đồng thời tạo hook dùng chung `src/hooks/common/use-revalidate-form-on-locale-change.ts` tự động re-trigger validate cho các trường đang có lỗi client-side (giữ nguyên lỗi `type === 'server'`) khi ngôn ngữ thay đổi.
2. **Các mảng hằng số cấp module chứa chuỗi dịch:**
   - Đã chuyển toàn bộ `LAYOUT_ROUTE_CONFIG`, `MENU_SEARCH_ITEMS`, `ACCOUNT_TAB_LIST`, `USER_GENDER_OPTIONS`, `CONNECTED_ACCOUNT_ITEMS`, `PRIMARY_COLOR_PRESETS`, `LAYOUT_MODE_OPTIONS`, `NAV_THEME_OPTIONS`, `TOAST_PLACEMENT_OPTIONS`, `ERROR_STATE_PRESETS`, `APP_ILLUSTRATIONS`, `AUTH_PAGE_ILLUSTRATIONS` sang metadata phi ngôn ngữ (`labelKey`, `descriptionKey`, `altKey`, `titleKey`, `keywordsKey`) hoặc factory `createLayoutRouteConfig(t)`.
3. **Tìm kiếm trong `MenuSearchDialog` hỗ trợ cả 2 ngôn ngữ:**
   - `keywords` trong `common.json` chứa từ khóa tìm kiếm song ngữ (EN + VI không dấu) và được resolve qua `t(item.keywordsKey).split(',')`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Zod v4 Schemas & Form Hooks
- [x] **Chuyển `src/schemas/auth.schema.ts` sang schema factory theo `TFunction<'validation'>`**
  - *Công việc:* Đã viết `createLoginSchema(t)`, `createForgotPasswordSchema(t)`, `createRegisterSchema(t)`, `createUpdateProfileSchema(t)`, `createChangePasswordSchema(t)` đọc toàn bộ thông điệp từ `validation.json` kèm biến nội suy (`AUTH_FIELD_LIMITS.*`); giữ nguyên 5 type `LoginFormValues`, `ForgotPasswordFormValues`, `RegisterFormValues`, `UpdateProfileFormValues`, `ChangePasswordFormValues`; xóa `AUTH_VALIDATION_MESSAGES` viết cứng tiếng Việt khỏi `src/constants/auth-validation.constant.ts`.
- [x] **Cập nhật 4 form hooks & `ForgotPasswordPage`**
  - *Công việc:* Tạo `src/hooks/common/use-revalidate-form-on-locale-change.ts` và cập nhật `use-login-form.ts`, `use-register-form.ts`, `use-update-profile-form.ts`, `use-change-password-form.ts`, `forgot-password.tsx` dùng `useMemo(() => create*Schema(t), [t])` + tự re-validate lỗi client khi đổi ngôn ngữ.

### 3.2. Layout, Navigation, Feedback & Document Title
- [x] **Layout & Search:** Đã cập nhật `layout.constant.ts`, `main-layout.tsx`, `menu-search.tsx`, `menu-search-dialog.tsx`, `menu-user-info.tsx`, `sidebar-collapse-button.tsx`.
- [x] **Feedback & Common:** Đã cập nhật `illustration.constant.ts`, `confirm-modal.constant.ts`, `confirm-modal.tsx`, `empty-search.tsx`, `error-state.tsx`, `page-in-development.tsx`, `session-verify-error.tsx`.
- [x] **Document Title & Route Titles:** Đã đổi `ROUTE_TITLES` → `ROUTE_TITLE_KEYS` trong `routes.constant.ts` và cập nhật các trang gọi `useDocumentTitle(t(...))` / `PageContainer title={t(...)}`.

### 3.3. Toàn bộ Pages & Hooks nghiệp vụ
- [x] **Auth module:** Đã cập nhật `auth.constant.ts`, `auth-layout.tsx`, `login.tsx`, `register.tsx`, `forgot-password.tsx`, `google-auth-button.tsx`, `github-auth-button.tsx`, `use-auth.ts`, `use-google-auth.ts`, `use-github-auth.ts`.
- [x] **Account module:** Đã cập nhật `account.constant.ts`, `account.tsx`, `account-profile-photo-card.tsx`, `account-connected-accounts-card.tsx`, `account-personal-info-card.tsx`, `account-change-password-card.tsx`, `account-session-security-card.tsx`.
- [x] **Settings, Home & 404:** Đã cập nhật `layout-settings.constant.ts`, `settings.tsx`, `nav-theme-selector.tsx`, `primary-color-selector.tsx`, `layout-mode-selector.tsx`, `toast-placement-selector.tsx`, `home.tsx`, `not-found.tsx`.

---

## 4. Danh sách file đã tạo mới / chỉnh sửa chính

| Nhóm | Đường dẫn |
| :--- | :--- |
| Schemas & Validation | `src/schemas/auth.schema.ts`, `src/constants/auth-validation.constant.ts`, `src/hooks/common/use-revalidate-form-on-locale-change.ts` (mới) |
| Hooks | `src/hooks/auth/` (`use-auth.ts`, `use-login-form.ts`, `use-register-form.ts`, `use-google-auth.ts`, `use-github-auth.ts`), `src/hooks/account/` (`use-update-profile-form.ts`, `use-change-password-form.ts`) |
| Layout & Feedback | `src/layouts/main-layout.tsx`, `src/layouts/auth-layout.tsx`, `src/components/layout/*`, `src/components/feedback/*`, `src/components/auth/*` |
| Constants | `src/constants/routes.constant.ts`, `src/constants/layout.constant.ts`, `src/constants/auth.constant.ts`, `src/constants/account.constant.ts`, `src/constants/layout-settings.constant.ts`, `src/constants/illustration.constant.ts`, `src/constants/confirm-modal.constant.ts` |
| Pages | `src/pages/auth/*`, `src/pages/account/*`, `src/pages/settings/*`, `src/pages/home/home.tsx`, `src/pages/not-found/not-found.tsx` |

---

## 5. Tiêu chí hoàn thành Phase 4

- [x] Không còn chuỗi hiển thị người dùng viết cứng trong JSX hay `src/constants/*.constant.ts` (quét tự động toàn bộ `src/` ngoài `src/locales/`: chỉ còn `nativeLabel: 'Tiếng Việt'` và regex bỏ dấu `đĐ` trong `string.ts`).
- [x] Chuyển `EN` ↔ `VI` trên mọi màn hình làm toàn bộ text, placeholder, tooltip, modal, toast, tab title, lỗi Zod và menu đổi ngay lập tức qua `useTranslation`.
- [x] `yarn lint` (`0 warnings, 0 errors` trên 113 files) và `yarn build` (`tsc -b && vite build`) pass hoàn toàn.
