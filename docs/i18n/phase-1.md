# Phase 1 — Nền tảng `i18next` + `react-i18next` Strict TypeScript & Bộ Từ điển JSON (`en` / `vi`)

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Thiết lập lõi `i18next` + `react-i18next` với kiểm kiểu TypeScript nghiêm ngặt (tuyệt đối không dùng `any`, tự gợi ý và báo lỗi key/interpolation lúc biên dịch) cùng toàn bộ 5 namespace từ điển song ngữ Tiếng Anh (`en` — mặc định) và Tiếng Việt (`vi`).

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Bundled static JSON resources (khởi tạo đồng bộ):** Import trực tiếp 5 file JSON cho `en` và `vi` vào `src/lib/i18n.ts` với `initAsync: false` thay vì tải bất đồng bộ qua HTTP backend. Với 2 ngôn ngữ quy mô vừa, khởi tạo đồng bộ giúp **zero flash of untranslated keys**, không cần thêm Suspense fallback và hoạt động ổn định cả khi offline.
- **Strict TypeScript (`CustomTypeOptions`):** Bind `resources` của `i18next` theo `(typeof I18N_RESOURCES)['en']` và bật `returnNull: false` để `t(...)` luôn trả về `string` chuẩn xác, đồng thời ép `VI_RESOURCES: typeof EN_RESOURCES` tại compile-time để bắt ngay key bị thiếu.
- **Tương thích `erasableSyntaxOnly` & `AGENTS.md`:** Dùng `const` object + union `type` cho `AppLocale`, `I18N_NAMESPACES`, `LanguageDescriptionKey` (không dùng TS `enum`); đặt tên file theo `kebab-case`.

---

## 3. Checklist đầu việc chi tiết

- [x] **Cài đặt thư viện i18n**
  - *Công việc:* Đã chạy `yarn add i18next react-i18next` (`i18next@27.2.12`, `react-i18next@18.0.3`) trong `react-project-base`.
  - *Tác dụng:* Cung cấp engine dịch chuẩn ngành hỗ trợ interpolation, pluralization, namespaces và React 19 hooks (`useTranslation`).

- [x] **Khai báo hằng số ngôn ngữ (`src/constants/i18n.constant.ts`)**
  - *Công việc:* Export:
    - `AppLocale = { EN: 'en', VI: 'vi' } as const` và type `AppLocale`
    - `DEFAULT_LOCALE: AppLocale = AppLocale.EN`
    - `SUPPORTED_LOCALES: readonly AppLocale[] = [AppLocale.EN, AppLocale.VI]`
    - `I18N_NAMESPACES = { COMMON: 'common', AUTH: 'auth', ACCOUNT: 'account', SETTINGS: 'settings', VALIDATION: 'validation' } as const` + `I18N_NAMESPACE_LIST`
    - `LanguageDescriptionKey` & `LANGUAGE_OPTIONS`: danh sách cấu hình hiển thị (`value`, `shortCode`: `'EN'` / `'VI'`, `nativeLabel`: `'English'` / `'Tiếng Việt'`, `descriptionKey`)
  - *Tác dụng:* Tập trung toàn bộ định danh ngôn ngữ và namespace, tránh Magic Strings.

- [x] **Xây dựng bộ từ điển Tiếng Anh (`src/locales/en/`) và Tiếng Việt (`src/locales/vi/`)**
  - *Công việc:* Đã tạo đủ 5 file JSON cho mỗi ngôn ngữ với cấu trúc 208 keys khớp nhau 1-1 (`common`: 63, `auth`: 36, `account`: 42, `settings`: 46, `validation`: 21):
    - `common.json`
    - `auth.json`
    - `account.json`
    - `settings.json`
    - `validation.json`
  - *Tác dụng:* Bao phủ toàn bộ văn bản UI, placeholder, aria-label, alt minh họa, thông báo lỗi/thành công và lỗi validate Zod.

- [x] **Khởi tạo instance `i18next` (`src/lib/i18n.ts`)**
  - *Công việc:*
    - Import 10 file JSON và khai báo `export const I18N_RESOURCES = { en: ..., vi: ... } as const` với ràng buộc `VI_RESOURCES: LocaleResourceBundle`.
    - Export `isAppLocale(value: unknown): value is AppLocale` và `getCurrentLocale(): AppLocale`.
    - Khởi tạo đồng bộ (`initAsync: false`) `i18n.use(initReactI18next).init(...)` với `lng` đọc từ `localStorage` (`LAYOUT_SETTINGS_STORAGE_KEY`, fallback `DEFAULT_LOCALE = 'en'`), `fallbackLng: DEFAULT_LOCALE`, `defaultNS: I18N_NAMESPACES.COMMON`, `returnNull: false`, `interpolation: { escapeValue: false }`.
  - *Tác dụng:* Đảm bảo ngôn ngữ sẵn sàng ngay trước khi React render cây component đầu tiên.

- [x] **Khai báo module augmentation strict (`src/types/i18next.d.ts`)**
  - *Công việc:* Mở rộng `declare module 'i18next'` với `CustomTypeOptions`: `defaultNS`, `resources: (typeof I18N_RESOURCES)['en']`, `returnNull: false`.
  - *Tác dụng:* TypeScript kiểm tra chặt toàn bộ namespace, key và biến nội suy tại compile-time.

---

## 4. Danh sách file đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `package.json` & `yarn.lock` | Cài đặt `i18next` và `react-i18next` |
| Mới | `src/constants/i18n.constant.ts` | Hằng số `AppLocale`, `DEFAULT_LOCALE`, `I18N_NAMESPACES`, `LANGUAGE_OPTIONS` |
| Mới | `src/locales/en/*.json` (5 files) | Từ điển Tiếng Anh (`common`, `auth`, `account`, `settings`, `validation` — 208 keys) |
| Mới | `src/locales/vi/*.json` (5 files) | Từ điển Tiếng Việt (`common`, `auth`, `account`, `settings`, `validation` — 208 keys) |
| Mới | `src/lib/i18n.ts` | Khởi tạo đồng bộ `i18next`, `isAppLocale`, `getCurrentLocale` |
| Mới | `src/types/i18next.d.ts` | Strict `CustomTypeOptions` cho `i18next` |

---

## 5. Tiêu chí hoàn thành Phase 1

- [x] Mọi key giữa `src/locales/en/*.json` và `src/locales/vi/*.json` khớp nhau 100% (208/208 keys & placeholders).
- [x] `CustomTypeOptions` strict TypeScript biên dịch sạch với `tsc -b` (`returnNull: false`, không `any`).
- [x] `yarn lint` (0 warnings, 0 errors trên 108 files) và `yarn build` (`tsc -b && vite build`) pass với 0 lỗi.
