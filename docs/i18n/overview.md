# Tài liệu Tổng quan & Kế hoạch Triển khai Module Đa ngôn ngữ (`i18n`) — `react-project-base` (FE)

Tài liệu tổng hợp kiến trúc đa ngôn ngữ (`i18n`), quy ước kỹ thuật, hợp đồng giao tiếp `Accept-Language` với Backend `nest-base`, và **theo dõi tiến độ triển khai theo từng Phase** trên Frontend (hỗ trợ **Tiếng Anh `en` — mặc định** và **Tiếng Việt `vi`**).

Quy ước trạng thái:
- `[x]` — Đã hoàn thành và kiểm chứng
- `[ ]` — Chưa thực hiện

---

## 1. Tổng quan tiến độ các Phase

### Hạ tầng nền tảng sẵn có
- [x] Hệ thống `LayoutSettings` lưu qua Redux Toolkit (`src/store/slices/layout-settings.slice.ts`), listener middleware (`layout-settings.middleware.ts`) và `localStorage` (`src/lib/layout-settings-storage.ts`)
- [x] Tầng `AntdProvider` (`src/providers/antd.tsx`) và Dayjs tập trung (`src/lib/date.ts`, `src/constants/date.constant.ts`) tuân thủ `.agents/rules/date-time.md`
- [x] Tầng Axios (`src/lib/http-client.ts`) gồm `httpClient` & `refreshHttpClient` kết nối tới `nest-base`
- [x] Bộ trang & layout chuẩn semantic tokens (`MainLayout`, `AuthLayout`, `HomePage`, `AccountPage`, `SettingsPage`, `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `NotFoundPage`)

### Danh sách các Phase triển khai
- [x] [Phase 1 — Nền tảng `i18next` + `react-i18next` Strict TypeScript & Bộ Từ điển JSON (`en` / `vi`)](./phase-1.md)
- [x] [Phase 2 — Redux `locale`, `localStorage`, Đồng bộ Đa tab, `I18nProvider`, AntD/Dayjs Locale & Axios `Accept-Language`](./phase-2.md)
- [x] [Phase 3 — UI Chuyển đổi Ngôn ngữ (`LanguageSwitcher` cho Header/Sider/Auth & `LanguageSelector` trong Settings)](./phase-3.md)
- [x] [Phase 4 — Đa ngôn ngữ hóa Zod v4 Schemas, Layout, Feedback & Toàn bộ Pages (`Auth`, `Account`, `Settings`, `Home`, `404`)](./phase-4.md)
- [x] [Phase 5 — Quy tắc `.agents/rules/i18n.md`, Đồng bộ `index.html` & Kiểm chứng End-to-End (FE + BE)](./phase-5.md)

---

## 2. Chi tiết nhanh các phần việc theo từng Phase

### Phase 1 — Nền tảng `i18next` + `react-i18next` Strict TypeScript & Từ điển JSON ([chi tiết](./phase-1.md))
- [x] Cài đặt `i18next` và `react-i18next`
- [x] Tạo `src/constants/i18n.constant.ts` (`AppLocale`, `DEFAULT_LOCALE = 'en'`, `SUPPORTED_LOCALES`, `I18N_NAMESPACES`, `LANGUAGE_OPTIONS`)
- [x] Tạo đầy đủ 5 namespace JSON song ngữ (`src/locales/en/*.json` và `src/locales/vi/*.json`): `common`, `auth`, `account`, `settings`, `validation` (208 keys khớp 1-1)
- [x] Khởi tạo đồng bộ `src/lib/i18n.ts` đọc locale ban đầu trực tiếp từ `localStorage` (`LAYOUT_SETTINGS_STORAGE_KEY`, fallback `'en'`) để không nháy ngôn ngữ sai ở lần render đầu
- [x] Khai báo strict module augmentation `src/types/i18next.d.ts` (`CustomTypeOptions`, `returnNull: false`, không `any`)

### Phase 2 — State, Lưu trữ, Đồng bộ Đa tab, Providers & Axios Header ([chi tiết](./phase-2.md))
- [x] Bổ sung `locale: AppLocale` vào `LayoutSettings`, `DEFAULT_LAYOUT_SETTINGS` (`en`), `layoutSettingsSlice` (`localeChanged`, `layoutSettingsHydrated`), `layout-settings-storage.ts` và `layout-settings.middleware.ts`
- [x] Giữ nguyên `locale` đang chọn khi người dùng bấm nút **Reset to defaults** trên `/settings` (tách biệt reset giao diện khỏi lựa chọn ngôn ngữ)
- [x] Tạo `src/providers/i18n.tsx` (`I18nProvider`) đồng bộ Redux `locale` → `i18next`, `dayjs`, `<html lang>`, và sự kiện `storage` đa tab; bọc trong `src/main.tsx`
- [x] Nâng cấp `src/lib/date.ts` (nạp `dayjs/locale/en` + `dayjs/locale/vi`) và `src/providers/antd.tsx` (chuyển đổi `enUS` / `viVN` theo Redux `locale`)
- [x] Gắn header `Accept-Language: <getCurrentLocale()>` trong request interceptor của cả `httpClient` và `refreshHttpClient` tại `src/lib/http-client.ts`

### Phase 3 — UI Chuyển đổi Ngôn ngữ ([chi tiết](./phase-3.md))
- [x] Tạo component tái sử dụng `src/components/layout/language-switcher.tsx` (`rfce`, 100% semantic tokens) với 3 vị trí (`HEADER`, `SIDER` hỗ trợ mở rộng & thu gọn, `AUTH`)
- [x] Tích hợp `LanguageSwitcher` vào `MainLayout` (Header chế độ `Mix`, Sidebar chế độ `Side`, Header mobile) và `AuthLayout` (góc trên-phải cho trang Login / Register / Forgot Password)
- [x] Tạo `src/pages/settings/components/language-selector.tsx` và tích hợp card **Ngôn ngữ** gọn gàng vào `src/pages/settings/settings.tsx` đồng nhất phong cách với `NavThemeSelector` và `LayoutModeSelector`

### Phase 4 — Đa ngôn ngữ hóa Zod v4, Layout, Feedback & Toàn bộ Pages ([chi tiết](./phase-4.md))
- [x] Chuyển toàn bộ Zod v4 schemas trong `src/schemas/auth.schema.ts` sang factory `create*Schema(t)` và cập nhật các form hooks (`useLoginForm`, `useRegisterForm`, `useUpdateProfileForm`, `useChangePasswordForm`, `ForgotPasswordPage`) kèm `useRevalidateFormOnLocaleChange` để thông báo lỗi validate đổi ngôn ngữ tức thì
- [x] Chuyển toàn bộ cấu hình tĩnh có chữ sang factory/key dùng `useTranslation`: `ProLayout` routes, `MenuSearchDialog` (kèm từ khóa song ngữ), `AccountPage` tabs, `USER_GENDER_OPTIONS`, `CONNECTED_ACCOUNT_ITEMS`, `ERROR_STATE_PRESETS`, `ConfirmModal` defaults, `useDocumentTitle`
- [x] Thay toàn bộ copy cứng trong `components/`, `layouts/`, `hooks/` và `pages/` (`Auth`, `Account`, `Settings`, `Home`, `NotFound`) bằng `t(...)`

### Phase 5 — Rules, SEO Mặc định & Kiểm chứng End-to-End ([chi tiết](./phase-5.md))
- [x] Tạo `.agents/rules/i18n.md` (bao gồm quy ước `const { t: translate } = useTranslation(...)`) và cập nhật liên kết trong `AGENTS.md`
- [x] Đồng bộ mặc định `<html lang="en">`, `og:locale="en_US"` và mô tả SEO mặc định tiếng Anh trong `index.html`
- [x] Chạy `yarn lint`, `yarn build` (`tsc -b && vite build`) và kiểm thử trình duyệt (mặc định `en`, chuyển đổi `en` ↔ `vi` tức thì, re-validate Zod, F5 persistence, Auth/404 và mobile `375px`)

---

## 3. Kiến trúc State & Quy chuẩn bắt buộc

| Tầng | Công cụ | Vai trò trong Module i18n | Tài liệu quy tắc |
| :--- | :--- | :--- | :--- |
| **Translation Engine** | **`i18next` + `react-i18next`** | Quản lý 5 namespaces JSON (`en` / `vi`), strict TypeScript `CustomTypeOptions`, khởi tạo đồng bộ từ `localStorage` | [AGENTS.md](../../AGENTS.md) |
| **Global Client State** | **Redux Toolkit (`layoutSettings.locale`)** | Single source of truth cho ngôn ngữ đang chọn, persist vào `localStorage` qua listener middleware, đồng bộ đa tab qua `storage` event | [redux.md](../../.agents/rules/redux.md) |
| **UI Library & Date** | **Ant Design v6 + Dayjs** | Tự động đổi `ConfigProvider.locale` (`enUS` / `viVN`) và `dayjs.locale` (`en` / `vi`) tập trung trong `src/lib/date.ts` | [date-time.md](../../.agents/rules/date-time.md) |
| **Form Validation** | **React Hook Form + Zod v4** | Schema factory `create*Schema(t)` memoized theo `t`, re-validate các trường đang có lỗi client khi đổi ngôn ngữ | [react-hook-form-zod.md](../../.agents/rules/react-hook-form-zod.md) |
| **API Sync (FE → BE)** | **Axios (`httpClient` & `refreshHttpClient`)** | Gắn `Accept-Language: en \| vi` trong mọi HTTP request lên `nest-base` để nhận toast/error/validation details đúng ngôn ngữ | [tanstack-query.md](../../.agents/rules/tanstack-query.md) |
| **Styling & UI** | **Semantic Tokens + AntD v6** | `LanguageSwitcher` & `LanguageSelector` dùng 100% semantic tokens, tuân thủ 1 component/file (`rfce`), không `dark:*` | [theming.md](../../.agents/rules/theming.md) · [DESIGN.md](../../DESIGN.md) |

---

## 4. Tổ chức Namespaces (`src/locales/{en,vi}/`)

| Namespace | File | Nội dung phụ trách |
| :--- | :--- | :--- |
| `common` *(default)* | `common.json` | Nút hành động chung, tiêu đề route, menu điều hướng, hộp tìm kiếm (`MenuSearchDialog`), user menu, sidebar collapse, `ConfirmModal`, `EmptySearch`, `PageInDevelopment`, `ErrorState` (400–500), giới tính, tên ngôn ngữ |
| `auth` | `auth.json` | Trang Đăng nhập, Đăng ký, Quên mật khẩu, Social Auth (Google/GitHub), lỗi xác thực phiên (`SessionVerifyError`), thông báo đăng xuất, alt minh họa Auth |
| `account` | `account.json` | Trang Hồ sơ (`/account`): tabs Tài khoản & Bảo mật, Ảnh đại diện, Tài khoản liên kết, Thông tin cá nhân, Đổi mật khẩu, Quản lý phiên & xác nhận đăng xuất mọi thiết bị |
| `settings` | `settings.json` | Trang Cài đặt (`/settings`): Giao diện & Màu sắc, Chế độ hiển thị, 8 màu chủ đạo, Kiểu bố cục (`Mix`/`Side`), Ngôn ngữ, Vị trí thông báo (6 góc + xem thử + khôi phục mặc định) |
| `validation` | `validation.json` | Toàn bộ thông báo validate client của Zod v4 (`auth.schema.ts`) hỗ trợ nội suy `{{min}}`, `{{max}}`, `{{maxBytes}}`, `{{minYear}}` |

---

## 5. Tài liệu liên quan

- [AGENTS.md](../../AGENTS.md) — Bộ quy tắc coding bắt buộc của `react-project-base`
- [DESIGN.md](../../DESIGN.md) — Đặc tả hệ thống thiết kế Modern Enterprise SaaS
- [Phase 1 — Nền tảng `i18next` Strict TypeScript & Từ điển JSON](./phase-1.md)
- [Phase 2 — Redux `locale`, `I18nProvider`, AntD/Dayjs & Axios `Accept-Language`](./phase-2.md)
- [Phase 3 — UI Chuyển đổi Ngôn ngữ (`LanguageSwitcher` & `LanguageSelector`)](./phase-3.md)
- [Phase 4 — Đa ngôn ngữ hóa Zod v4, Layout, Feedback & Toàn bộ Pages](./phase-4.md)
- [Phase 5 — Rules `.agents/rules/i18n.md`, SEO & Kiểm chứng End-to-End](./phase-5.md)
