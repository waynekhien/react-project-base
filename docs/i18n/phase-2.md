# Phase 2 — Redux `locale`, `localStorage`, Đồng bộ Đa tab, `I18nProvider`, AntD/Dayjs Locale & Axios `Accept-Language`

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Kết nối lựa chọn ngôn ngữ vào vòng đời toàn ứng dụng: lưu trữ qua Redux Toolkit (`layoutSettings.locale`) + `localStorage`, đồng bộ tức thì giữa nhiều tab, tự động cập nhật `i18next`, **Ant Design v6** (`enUS` / `viVN`), **Dayjs** (`en` / `vi`), `<html lang>`, và đính kèm header `Accept-Language` lên mọi request gọi sang Backend `nest-base`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [AGENTS.md](../../AGENTS.md) Rule 8: tách riêng `I18nProvider` trong `src/providers/i18n.tsx` (`rfce`, `export default`), không viết logic provider trực tiếp trong `src/main.tsx`.
- Tuân thủ [date-time.md](../../.agents/rules/date-time.md): toàn bộ import `'dayjs/locale/en'` và `'dayjs/locale/vi'` chỉ nằm trong `src/lib/date.ts`.
- Tuân thủ [redux.md](../../.agents/rules/redux.md): reducer thuần khiết, không có side effect trong slice; lưu `localStorage` qua listener middleware.
- **Bảo toàn ngôn ngữ khi Reset giao diện:** Action `layoutSettingsReset` khôi phục `layoutMode`, `navTheme`, `colorPrimary`, `toastPlacement` về mặc định nhưng **giữ nguyên `state.locale`** (và `isDefaultLayoutSettings` chỉ so sánh 4 thuộc tính giao diện) để người dùng đang xem tiếng Việt bấm khôi phục giao diện không bị đột ngột đổi ngôn ngữ.
- **Tránh circular dependency:** Tách `isAppLocale` sang `src/lib/locale.ts` để cả `layout-settings-storage.ts` và `i18n.ts` dùng chung; `http-client.ts` đọc ngôn ngữ qua `getCurrentLocale()` từ `src/lib/i18n.ts` thay vì import trực tiếp Redux `store`.

---

## 3. Checklist đầu việc chi tiết

- [x] **Mở rộng `LayoutSettings` thêm `locale`**
  - *Công việc:*
    - `src/lib/locale.ts`: tách helper thuần `isAppLocale` dùng chung.
    - `src/types/layout-settings.type.ts`: thêm `locale: AppLocale` vào `LayoutSettings`.
    - `src/constants/layout-settings.constant.ts`: thêm `locale: DEFAULT_LOCALE` (`'en'`) vào `DEFAULT_LAYOUT_SETTINGS`.
    - `src/lib/layout-settings-storage.ts`: validate `rawData.locale` qua `isAppLocale` trong `parseLayoutSettings`, export `parseLayoutSettingsJson` dùng chung cho khởi động và cross-tab `storage` listener; giữ `isDefaultLayoutSettings` so sánh 4 thuộc tính giao diện.
    - `src/store/slices/layout-settings.slice.ts`: thêm action `localeChanged(AppLocale)` và `layoutSettingsHydrated(LayoutSettings)`; cập nhật `layoutSettingsReset` giữ nguyên `state.locale`.
    - `src/store/middleware/layout-settings.middleware.ts`: lắng nghe `localeChanged` lưu `localStorage`; khi `layoutSettingsReset` lưu lại state đã reset (kèm `locale` hiện tại) hoặc clear nếu `locale === DEFAULT_LOCALE`.
  - *Tác dụng:* Lưu trữ bền vững lựa chọn ngôn ngữ qua F5 và tách bạch sạch giữa cài đặt giao diện và ngôn ngữ.

- [x] **Tạo `I18nProvider` (`src/providers/i18n.tsx`) & tích hợp `src/main.tsx`**
  - *Công việc:*
    - Bọc `<I18nextProvider i18n={i18n}>`.
    - Khi `locale` trong Redux thay đổi: gọi `void i18n.changeLanguage(locale)`, `configureDateLocale(locale)`, và gán `document.documentElement.lang = locale`.
    - Lắng nghe `window.addEventListener('storage', ...)` cho `LAYOUT_SETTINGS_STORAGE_KEY`: khi tab khác đổi settings/ngôn ngữ, parse qua `parseLayoutSettingsJson` và dispatch `layoutSettingsHydrated(...)`.
    - Cập nhật `src/lib/i18n.ts` đọc locale ban đầu trực tiếp qua `loadLayoutSettings().locale` và cấu hình `configureDateLocale(initialLocale)` ngay trước render đầu tiên.
    - Bọc `I18nProvider` trong `src/main.tsx` nằm trong `ReduxProvider` và bao ngoài `ReactQueryProvider` / `AntdProvider`.
  - *Tác dụng:* Đổi ngôn ngữ ở 1 tab tự động đồng bộ toàn bộ ứng dụng ở mọi tab đang mở.

- [x] **Nâng cấp Dayjs (`src/lib/date.ts`, `src/constants/date.constant.ts`) & Ant Design (`src/providers/antd.tsx`)**
  - *Công việc:*
    - `src/constants/date.constant.ts`: đặt `DATE_LOCALE: AppLocale = DEFAULT_LOCALE` (`'en'`).
    - `src/lib/date.ts`: import cả `'dayjs/locale/en'` và `'dayjs/locale/vi'`, siết kiểu `configureDateLocale(locale: AppLocale = DATE_LOCALE)`.
    - `src/providers/antd.tsx`: import `enUS` từ `antd/locale/en_US` và `viVN` từ `antd/locale/vi_VN`, chọn `locale={ANTD_LOCALES[locale]}` động theo Redux `state.layoutSettings.locale`; bỏ lời gọi `configureDateLocale()` tĩnh ở đầu file (do `src/lib/i18n.ts` & `I18nProvider` quản lý tập trung).
  - *Tác dụng:* DatePicker, Table, Pagination, Modal, Popconfirm, Empty của Ant Design tự động đổi ngôn ngữ theo người dùng.

- [x] **Đồng bộ `Accept-Language` lên Backend (`src/constants/api.constant.ts`, `src/lib/http-client.ts`)**
  - *Công việc:*
    - Thêm `ACCEPT_LANGUAGE: 'Accept-Language'` vào `HTTP_HEADER` trong `src/constants/api.constant.ts`.
    - Gắn request interceptor dùng chung `setAcceptLanguageHeader` trên **cả `httpClient` và `refreshHttpClient`** để set `config.headers.set(HTTP_HEADER.ACCEPT_LANGUAGE, getCurrentLocale())` trước mọi request (kể cả public auth endpoints trước khi đăng nhập).
  - *Tác dụng:* Mọi thông điệp thành công/lỗi/validation từ `nest-base` luôn khớp chính xác với ngôn ngữ người dùng đang chọn trên FE.

---

## 4. Danh sách file đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `src/lib/locale.ts` | Helper `isAppLocale` dùng chung tránh circular dependency |
| Sửa | `src/types/layout-settings.type.ts` | Thêm `locale: AppLocale` vào `LayoutSettings` |
| Sửa | `src/constants/layout-settings.constant.ts` | Thêm `locale: DEFAULT_LOCALE` vào `DEFAULT_LAYOUT_SETTINGS` |
| Sửa | `src/lib/layout-settings-storage.ts` | Parse & validate `locale` từ `localStorage`, export `parseLayoutSettingsJson` |
| Sửa | `src/store/slices/layout-settings.slice.ts` | Thêm `localeChanged` & `layoutSettingsHydrated`, bảo toàn `locale` khi reset |
| Sửa | `src/store/middleware/layout-settings.middleware.ts` | Lưu `locale` vào `localStorage` khi thay đổi / reset |
| Sửa | `src/lib/i18n.ts` | Dùng lại `loadLayoutSettings().locale`, `isAppLocale` và `configureDateLocale` |
| Mới | `src/providers/i18n.tsx` | `I18nProvider` đồng bộ `i18next`, `dayjs`, `<html lang>` & cross-tab `storage` |
| Sửa | `src/main.tsx` | Bọc `I18nProvider` trong cây Provider gốc |
| Sửa | `src/constants/date.constant.ts` | Đồng bộ `DATE_LOCALE = DEFAULT_LOCALE` (`'en'`) |
| Sửa | `src/lib/date.ts` | Nạp cả `dayjs/locale/en` và `dayjs/locale/vi`, siết kiểu `AppLocale` |
| Sửa | `src/providers/antd.tsx` | Chuyển đổi `enUS` / `viVN` động cho `ConfigProvider` |
| Sửa | `src/constants/api.constant.ts` | Bổ sung `HTTP_HEADER.ACCEPT_LANGUAGE` |
| Sửa | `src/lib/http-client.ts` | Gắn header `Accept-Language` cho cả `httpClient` và `refreshHttpClient` |

---

## 5. Tiêu chí hoàn thành Phase 2

- [x] Đổi `locale` trong Redux tự động đồng bộ `i18n.language`, `dayjs.locale()`, `<html lang>`, Ant Design `ConfigProvider`, `localStorage`, cross-tab `storage` và header `Accept-Language`.
- [x] `layoutSettingsReset` bảo toàn `locale` đang chọn.
- [x] `yarn lint` (0 warnings, 0 errors trên 110 files) và `yarn build` (`tsc -b && vite build`) pass với 0 lỗi.
