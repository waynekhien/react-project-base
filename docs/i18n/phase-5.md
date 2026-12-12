# Phase 5 — Quy tắc `.agents/rules/i18n.md`, Đồng bộ `index.html` & Kiểm chứng End-to-End (FE + BE)

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Chuẩn hóa bộ quy tắc i18n lâu dài cho dự án FE, đồng bộ ngôn ngữ mặc định `en` trong `index.html`, và kiểm chứng End-to-End toàn bộ trải nghiệm đa ngôn ngữ giữa FE (`react-project-base`) và BE (`nest-base`).

---

## 2. Checklist đầu việc chi tiết

- [ ] **Tạo tài liệu quy tắc i18n (`.agents/rules/i18n.md`) & cập nhật `AGENTS.md`**
  - *Công việc:*
    - Viết `.agents/rules/i18n.md` quy định rõ:
      - Cấm hardcode chuỗi hiển thị người dùng trong `.tsx` hoặc `src/constants/`.
      - Quy tắc đặt key và phân chia namespace trong `src/locales/{en,vi}/`.
      - Cách viết Zod v4 schema factory theo `TFunction<'validation'>`.
      - Quy tắc dùng `getCurrentLocale()` / `Accept-Language` và không gọi `dayjs.locale()` ngoài `src/lib/date.ts`.
    - Bổ sung mục liên kết tới `.agents/rules/i18n.md` trong mục 10 của `AGENTS.md`.
  - *Tác dụng:* Đảm bảo mọi tính năng mới phát triển về sau tự động tuân thủ chuẩn đa ngôn ngữ của dự án.

- [ ] **Đồng bộ `index.html` theo ngôn ngữ mặc định `en`**
  - *Công việc:* Cập nhật `<html lang="en">`, `og:locale` (`en_US`) và mô tả SEO tĩnh mặc định bằng tiếng Anh trong `index.html` khớp với `DEFAULT_LOCALE = 'en'` (runtime `<html lang>` tự động đổi theo `I18nProvider`).
  - *Tác dụng:* Đảm bảo nhất quán giữa HTML tĩnh lúc mới tải và ngôn ngữ mặc định của ứng dụng.

- [ ] **Kiểm chứng tự động (Lint & Build)**
  - *Lệnh chạy:*
    ```bash
    yarn lint
    yarn build
    ```
  - *Yêu cầu:* `0 warnings, 0 errors` trên toàn bộ file; `tsc -b` không có lỗi kiểu key/interpolation i18next.

- [ ] **Kiểm thử thủ công End-to-End (FE + BE `nest-base` cùng nhánh `feat/i18n`)**
  - [ ] **Lần đầu truy cập (xóa `localStorage`):** Toàn bộ UI hiển thị **English (`en`)**, `<html lang="en">`, tiêu đề tab trình duyệt tiếng Anh, DatePicker lịch tiếng Anh.
  - [ ] **Trang Auth (`/auth/login`, `/auth/register`, `/auth/forgot-password`):**
    - [ ] Đổi sang `Tiếng Việt` bằng `LanguageSwitcher` góc trên-phải → toàn bộ label, placeholder, nút bấm, lỗi Zod client và lỗi BE (`401 invalid_credentials`, `409 user_already_exists`, `422`) lập tức hiển thị tiếng Việt.
    - [ ] Đổi ngược lại `English` khi form đang hiển thị lỗi Zod → câu lỗi đổi sang tiếng Anh mượt mà.
  - [ ] **Trang chính, Hồ sơ & Cài đặt (sau khi đăng nhập):**
    - [ ] Kiểm tra toast thành công từ BE (`POST /auth/login`, `PATCH /auth/me`) hiển thị đúng ngôn ngữ đang chọn.
    - [ ] Kiểm tra `MainLayout` chế độ `Mix` & `Side` (cả sidebar mở rộng và thu gọn), `MenuSearchDialog` (tìm kiếm theo từ khóa EN/VI), `MenuUserInfo`, `AccountPage` (2 tab, Gender select, DatePicker, ConfirmModal `Logout all`), `SettingsPage` (gồm `LanguageSelector`, tooltip màu chủ đạo, preview toast, và hành vi nút `Reset to defaults` không làm nhảy ngôn ngữ).
    - [ ] Kiểm tra Light / Dark / System mode và responsive mobile (`375px`).
  - [ ] **Lưu trữ & Đồng bộ đa tab:**
    - [ ] F5 tải lại trang → giữ đúng ngôn ngữ đã chọn, không bị nháy sang ngôn ngữ khác lúc khởi động.
    - [ ] Mở 2 tab song song, đổi ngôn ngữ ở tab 1 → tab 2 tự động chuyển ngôn ngữ ngay lập tức.

- [ ] **Cập nhật trạng thái tài liệu**
  - *Công việc:* Đánh dấu `[x]` toàn bộ các mục đã hoàn thành trong `docs/i18n/overview.md` và `docs/i18n/phase-1..5.md`.

---

## 3. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Mới | `.agents/rules/i18n.md` | Bộ quy tắc lập trình đa ngôn ngữ cho dự án FE |
| Sửa | `AGENTS.md` | Liên kết `.agents/rules/i18n.md` vào mục 10 |
| Sửa | `index.html` | Đồng bộ `<html lang="en">` và mô tả SEO mặc định tiếng Anh |
| Sửa | `docs/i18n/overview.md` & `docs/i18n/phase-*.md` | Cập nhật tiến độ `[x]` và kết quả kiểm chứng |

---

## 4. Kết quả kiểm chứng

- [ ] `yarn lint` (`oxlint`): `0 warnings, 0 errors`
- [ ] `yarn build` (`tsc -b && vite build`): thành công không lỗi
- [ ] Đã kiểm thử End-to-End đầy đủ cả 2 ngôn ngữ `en` / `vi` giữa FE và BE
- [ ] Đã kiểm tra Light/Dark mode, `Mix`/`Side` mode, mobile responsive và đồng bộ đa tab
