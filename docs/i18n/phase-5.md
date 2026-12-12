# Phase 5 — Quy tắc `.agents/rules/i18n.md`, Đồng bộ `index.html` & Kiểm chứng End-to-End (FE + BE)

- **Trạng thái:** `[x]` Đã hoàn thành phần rule, `index.html`, build & kiểm thử trình duyệt (luồng đã đăng nhập kèm BE sống để người dùng test cuối cùng sau khi chạy migration DB)
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Chuẩn hóa bộ quy tắc i18n lâu dài cho dự án FE, đồng bộ ngôn ngữ mặc định `en` trong `index.html`, và kiểm chứng End-to-End toàn bộ trải nghiệm đa ngôn ngữ giữa FE (`react-project-base`) và BE (`nest-base`).

---

## 2. Checklist đầu việc chi tiết

- [x] **Tạo tài liệu quy tắc i18n (`.agents/rules/i18n.md`) & cập nhật `AGENTS.md`**
  - *Công việc:*
    - Viết `.agents/rules/i18n.md` quy định rõ:
      - Cấm hardcode chuỗi hiển thị người dùng trong `.tsx` hoặc `src/constants/`.
      - Bắt buộc dùng destructure alias tường minh `const { t: translate } = useTranslation(...)` (cấm viết tắt `t`).
      - Quy tắc đặt key và phân chia 5 namespaces khớp 1-1 trong `src/locales/{en,vi}/`.
      - Cách viết Zod v4 schema factory theo `ValidationTranslator` + `useRevalidateFormOnLocaleChange`.
      - Quy tắc dùng Redux `localeChanged` / `getCurrentLocale()` / `Accept-Language` và chỉ gọi `dayjs` trong `src/lib/date.ts`.
    - Bổ sung `src/locales/` vào mục 8 và liên kết `.agents/rules/i18n.md` vào mục 10 của `AGENTS.md`.
  - *Tác dụng:* Đảm bảo mọi tính năng mới phát triển về sau tự động tuân thủ chuẩn đa ngôn ngữ của dự án.

- [x] **Đồng bộ `index.html` theo ngôn ngữ mặc định `en`**
  - *Công việc:* Cập nhật `<html lang="en">`, `og:locale` (`en_US`) và mô tả SEO tĩnh mặc định bằng tiếng Anh trong `index.html` khớp với `DEFAULT_LOCALE = 'en'` (runtime `<html lang>` tự động đổi theo `I18nProvider`).
  - *Tác dụng:* Đảm bảo nhất quán giữa HTML tĩnh lúc mới tải và ngôn ngữ mặc định của ứng dụng.

- [x] **Kiểm chứng tự động (Lint & Build)**
  - *Lệnh chạy:*
    ```bash
    yarn lint
    yarn build
    ```
  - *Kết quả:* `0 warnings, 0 errors` (113 files, 180 rules); `tsc -b && vite build` pass sạch.

- [x] **Kiểm thử trên trình duyệt thực tế (Guest / Auth / 404 / Mobile & Persistence)**
  - [x] **Lần đầu truy cập:** Toàn bộ UI hiển thị **English (`en`)**, `<html lang="en">`, tiêu đề tab `"Sign in - React App"`.
  - [x] **Trang Auth (`/auth/login`, `/auth/register`, `/auth/forgot-password`) & 404 (`/does-not-exist`):**
    - [x] Submit form trống → hiện lỗi Zod tiếng Anh; đổi sang `Tiếng Việt` bằng `LanguageSwitcher` → toàn bộ UI, `<html lang="vi">`, tiêu đề tab và lỗi Zod hiện hành lập tức đổi sang tiếng Việt không cần reload.
    - [x] F5 tải lại trang → giữ bền vững Tiếng Việt; đổi ngược `English` trên `/auth/register` → đổi tức thì sang Tiếng Anh.
    - [x] Responsive mobile `375×812`: 0 lỗi console, không tràn ngang, `LanguageSwitcher` không chồng lấn tiêu đề form.
  - [ ] **Kiểm thử tích hợp FE + BE sau khi đăng nhập (tùy chọn khi chạy song song `nest-base` + `react-project-base`):**
    - [ ] Kiểm tra toast thành công từ BE (`POST /auth/login`, `PATCH /auth/me`), `MainLayout` (`Mix`/`Side` mở rộng & thu gọn), `MenuSearchDialog`, `AccountPage`, `SettingsPage` (`LanguageSelector`, `Reset to defaults` bảo toàn ngôn ngữ), Light/Dark mode và đồng bộ 2 tab song song.

- [x] **Cập nhật trạng thái tài liệu**
  - *Công việc:* Đánh dấu `[x]` toàn bộ các mục đã hoàn thành trong `docs/i18n/overview.md` và `docs/i18n/phase-1..5.md`.

---

## 3. Danh sách file đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `.agents/rules/i18n.md` | Bộ quy tắc lập trình đa ngôn ngữ cho dự án FE |
| Sửa | `AGENTS.md` | Bổ sung `src/locales/` vào cấu trúc thư mục và liên kết `.agents/rules/i18n.md` ở mục 10 |
| Sửa | `index.html` | Đồng bộ `<html lang="en">`, `og:locale="en_US"` và mô tả SEO mặc định tiếng Anh |
| Sửa | `docs/i18n/overview.md` & `docs/i18n/phase-5.md` | Cập nhật tiến độ `[x]` và kết quả kiểm chứng |

---

## 4. Kết quả kiểm chứng

- [x] `yarn lint` (`oxlint`): `0 warnings, 0 errors` (113 files)
- [x] `yarn build` (`tsc -b && vite build`): thành công không lỗi
- [x] Đã kiểm thử trực quan trên trình duyệt thực tế (`en` mặc định, `en` ↔ `vi` tức thì, re-validate Zod, F5 persistence, Auth/404, mobile `375×812`)
- [ ] Kiểm thử tích hợp trực tiếp các màn hình sau đăng nhập với BE đang chạy (`nest-base` trên nhánh `feat/i18n`)
