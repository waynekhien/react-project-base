# Phase 4 — Đa ngôn ngữ hóa Zod v4 Schemas, Layout, Feedback & Toàn bộ Pages (`Auth`, `Account`, `Settings`, `Home`, `404`)

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Chuyển đổi toàn bộ văn bản người dùng nhìn thấy trên FE sang sử dụng `useTranslation(...)` với strict TypeScript keys, bao gồm các **Zod v4 validation schemas động**, các mảng cấu hình tĩnh (`ProLayout` menu, `MenuSearchDialog`, `Gender`, `ErrorState`, `Settings options`), tiêu đề tab trình duyệt (`document.title`) và toàn bộ các trang/component.

---

## 2. Rủi ro cần xử lý triệt để trong Phase 4

1. **Zod v4 Schema tĩnh không tự đổi ngôn ngữ:**
   - Hiện tại `loginSchema`, `registerSchema`, `forgotPasswordSchema`, `updateProfileSchema`, `changePasswordSchema` là hằng số cấp module → thông báo lỗi bị đóng băng ở ngôn ngữ lúc tải trang.
   - **Giải pháp:** Chuyển thành factory functions `createLoginSchema(t)`, `createRegisterSchema(t)`, `createForgotPasswordSchema(t)`, `createUpdateProfileSchema(t)`, `createChangePasswordSchema(t)` được `useMemo` theo `t` trong các form hooks; đồng thời khi `i18n.language` thay đổi, re-trigger validate cho các trường đang có lỗi client-side (không xóa lỗi `type === 'server'`) để câu báo lỗi lập tức đổi theo ngôn ngữ mới.
2. **Các mảng hằng số cấp module chứa chuỗi dịch:**
   - `LAYOUT_ROUTE_CONFIG`, `MENU_SEARCH_ITEMS`, `ACCOUNT_TAB_LIST`, `USER_GENDER_OPTIONS`, `CONNECTED_ACCOUNT_ITEMS`, `PRIMARY_COLOR_PRESETS`, `LAYOUT_MODE_OPTIONS`, `NAV_THEME_OPTIONS`, `TOAST_PLACEMENT_OPTIONS`, `ERROR_STATE_PRESETS`, `APP_ILLUSTRATIONS`.
   - **Giải pháp:** Chỉ lưu metadata phi ngôn ngữ (`path`, `value`, `icon`, `src`, `labelKey`, `descriptionKey`, `altKey`) trong `src/constants/`, còn label/mô tả hiển thị được resolve bằng `t(...)` (kèm `useMemo` khi cần) trong component tiêu thụ.
3. **Tìm kiếm trong `MenuSearchDialog` hỗ trợ cả 2 ngôn ngữ:**
   - `keywords` trong `MENU_SEARCH_ITEMS` lưu từ khóa tìm kiếm của cả tiếng Anh lẫn tiếng Việt (hoặc từ namespace `common`) để người dùng gõ `"settings"` hay `"cai dat"` đều tìm ra trang Cài đặt mượt mà.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Zod v4 Schemas & Form Hooks
- [ ] **Chuyển `src/schemas/auth.schema.ts` sang schema factory theo `TFunction<'validation'>`**
  - *Công việc:* Viết `createLoginSchema(t)`, `createForgotPasswordSchema(t)`, `createRegisterSchema(t)`, `createUpdateProfileSchema(t)`, `createChangePasswordSchema(t)` đọc toàn bộ thông điệp từ `validation.json` kèm biến nội suy (`AUTH_FIELD_LIMITS.*`); giữ nguyên 5 type `LoginFormValues`, `ForgotPasswordFormValues`, `RegisterFormValues`, `UpdateProfileFormValues`, `ChangePasswordFormValues`.
  - *Tác dụng:* Loại bỏ `AUTH_VALIDATION_MESSAGES` viết cứng tiếng Việt trong `src/constants/auth-validation.constant.ts`.
- [ ] **Cập nhật 4 form hooks & `ForgotPasswordPage`**
  - *Công việc:* Cập nhật `use-login-form.ts`, `use-register-form.ts`, `use-update-profile-form.ts`, `use-change-password-form.ts`, và `forgot-password.tsx` dùng `useMemo(() => create*Schema(t), [t])` + tự re-validate lỗi client khi đổi ngôn ngữ.

### 3.2. Layout, Navigation, Feedback & Document Title
- [ ] **Layout & Search:** Cập nhật `layout.constant.ts`, `main-layout.tsx` (tạo `ProLayout` `route` động theo `t`), `menu-search.tsx`, `menu-search-dialog.tsx`, `menu-user-info.tsx`, `sidebar-collapse-button.tsx`.
- [ ] **Feedback & Common:** Cập nhật `illustration.constant.ts`, `confirm-modal.constant.ts`, `confirm-modal.tsx`, `empty-search.tsx`, `error-state.tsx`, `page-in-development.tsx`, `session-verify-error.tsx`.
- [ ] **Document Title & Route Titles:** Cập nhật `routes.constant.ts` (dùng key thay cho `ROUTE_TITLES` cứng) và các trang gọi `useDocumentTitle(t(...))` để tiêu đề tab trình duyệt đổi tức thì khi chuyển ngôn ngữ.

### 3.3. Toàn bộ Pages & Hooks nghiệp vụ
- [ ] **Auth module:** Cập nhật `auth.constant.ts`, `login.tsx`, `register.tsx`, `forgot-password.tsx`, `google-auth-button.tsx`, `github-auth-button.tsx`, `use-auth.ts`, `use-google-auth.ts`, `use-github-auth.ts` (toàn bộ label, placeholder, link, nút social, toast đăng xuất).
- [ ] **Account module:** Cập nhật `account.constant.ts`, `account.tsx`, `account-profile-photo-card.tsx`, `account-connected-accounts-card.tsx`, `account-personal-info-card.tsx` (bao gồm options giới tính `Male`/`Female`/`Other`), `account-change-password-card.tsx`, `account-session-security-card.tsx`.
- [ ] **Settings, Home & 404:** Cập nhật `layout-settings.constant.ts`, `settings.tsx`, `nav-theme-selector.tsx`, `primary-color-selector.tsx` (bao gồm tooltip màu & tên màu đang dùng), `layout-mode-selector.tsx`, `toast-placement-selector.tsx` (bao gồm toast xem thử), `home.tsx`, `not-found.tsx`.

---

## 4. Danh sách file dự kiến chỉnh sửa chính

| Nhóm | Đường dẫn |
| :--- | :--- |
| Schemas & Validation | `src/schemas/auth.schema.ts`, `src/constants/auth-validation.constant.ts` |
| Hooks | `src/hooks/auth/` (`use-auth.ts`, `use-login-form.ts`, `use-register-form.ts`, `use-google-auth.ts`, `use-github-auth.ts`), `src/hooks/account/` (`use-update-profile-form.ts`, `use-change-password-form.ts`) |
| Layout & Feedback | `src/layouts/main-layout.tsx`, `src/layouts/auth-layout.tsx`, `src/components/layout/*`, `src/components/feedback/*`, `src/components/auth/*` |
| Constants | `src/constants/routes.constant.ts`, `src/constants/layout.constant.ts`, `src/constants/auth.constant.ts`, `src/constants/account.constant.ts`, `src/constants/layout-settings.constant.ts`, `src/constants/illustration.constant.ts`, `src/constants/confirm-modal.constant.ts` |
| Pages | `src/pages/auth/*`, `src/pages/account/*`, `src/pages/settings/*`, `src/pages/home/home.tsx`, `src/pages/not-found/not-found.tsx` |

---

## 5. Tiêu chí hoàn thành Phase 4

- [ ] Không còn chuỗi tiếng Việt/Anh hiển thị trực tiếp viết cứng trong JSX hay `src/constants/*.constant.ts`.
- [ ] Chuyển `EN` ↔ `VI` trên mọi màn hình làm toàn bộ text, placeholder, tooltip, modal, toast, tab title, lỗi Zod và menu đổi ngay lập tức không cần reload.
- [ ] `yarn lint` (`0 warnings, 0 errors`) và `yarn build` (`tsc -b && vite build`) pass hoàn toàn.
