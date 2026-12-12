# Phase 3 — UI Chuyển đổi Ngôn ngữ (`LanguageSwitcher` cho Header/Sider/Auth & `LanguageSelector` trong Settings)

- **Trạng thái:** `[x]` Đã hoàn thành triển khai & build (kiểm chứng trực quan Light/Dark/Responsive sẽ chạy tổng thể cùng BE ở Phase 5)
- **Quay lại:** [Tổng quan & Tiến độ Module i18n](./overview.md)

---

## 1. Mục tiêu

Xây dựng bộ giao diện chuyển đổi ngôn ngữ trực quan, nhất quán với hệ thống thiết kế Modern Enterprise SaaS ([DESIGN.md](../../DESIGN.md)) và đặt tại đủ 2 điểm chạm:
1. **Đổi nhanh mọi lúc (`LanguageSwitcher`):** trên Header (`Mix` mode & mobile), Sidebar (`Side` mode mở rộng & thu gọn), và góc trên-phải trang Auth (`Login`, `Register`, `Forgot Password`).
2. **Quản lý tập trung (`LanguageSelector`):** mục chọn Ngôn ngữ trong trang Cài đặt (`/settings`).

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tuân thủ [theming.md](../../.agents/rules/theming.md) và [DESIGN.md](../../DESIGN.md):
  - 100% dùng **semantic tokens** (`bg-surface`, `bg-surface-subtle`, `bg-surface-hover`, `border-default`, `border-strong`, `border-primary`, `text-heading`, `text-foreground-muted`, `text-nav-foreground`, `bg-primary`, `text-primary-foreground`). Cấm viết `dark:*` hoặc màu palette thô.
  - Mọi `<button>` khai báo rõ `type="button"`, có `aria-label`, `aria-pressed` / `aria-expanded` và `focus-visible:outline-primary` / `focus-visible:ring-primary/50`.
  - Mỗi component tách đúng 1 file `.tsx` (`rfce` + `export default`), không viết hằng số classNames nhỏ ra đầu file (viết inline trong JSX).
- **Thiết kế `LanguageSwitcher`:**
  - Dùng icon `<GlobalOutlined />` kết hợp mã ngắn (`EN` / `VI`) hoặc tên ngôn ngữ đầy đủ (`English` / `Tiếng Việt`), mở Ant Design `<Dropdown>` liệt kê `LANGUAGE_OPTIONS` kèm dấu `<CheckOutlined />` tại ngôn ngữ đang chọn.
  - Ở `SIDER` mode khi thu gọn (`collapsed`), hiển thị nút icon gọn kèm `<Tooltip placement="right">` (tự đóng tooltip khi mở dropdown, bọc `<Tooltip>` bên trong `<button>` giống `MenuUserInfo`).
- **Thiết kế `LanguageSelector` trên trang `/settings`:**
  - Đặt trong 1 `ProCard` ngang gọn gàng (`flex-col lg:flex-row lg:items-center lg:justify-between`) bên dưới cụm card cài đặt: tiêu đề + mô tả bên trái, 2 thẻ chọn `English (EN)` và `Tiếng Việt (VI)` bên phải dùng chung style vòng chọn bên trái (`border-primary bg-surface-subtle ring-1 ring-primary`) giống `NavThemeSelector` và `LayoutModeSelector`.

---

## 3. Checklist đầu việc chi tiết

- [x] **Tạo component `LanguageSwitcher` (`src/components/layout/language-switcher.tsx`)**
  - *Công việc:*
    - Hỗ trợ prop `placement: LanguageSwitcherPlacement` (`HEADER`, `SIDER`, `AUTH`) và `collapsed?: boolean`.
    - Đọc `locale` từ Redux, dispatch `localeChanged(nextLocale)` khi chọn ngôn ngữ mới trong `<Dropdown>`.
    - Đồng bộ đầy đủ Light / Dark / System mode và màu chủ đạo động `--primary`.
  - *Tác dụng:* Người dùng (kể cả khách chưa đăng nhập) đổi ngôn ngữ trong 1 cú click ở bất kỳ màn hình nào.

- [x] **Tích hợp `LanguageSwitcher` vào `MainLayout` (`src/layouts/main-layout.tsx`)**
  - *Công việc:*
    - Chế độ `Mix` (desktop) & màn hình mobile: hiển thị `LanguageSwitcher` (`placement={LanguageSwitcherPlacement.HEADER}`) gọn gàng bên cạnh `MenuUserInfo` trên header.
    - Chế độ `Side` (desktop): đặt `LanguageSwitcher` (`placement={LanguageSwitcherPlacement.SIDER}`, truyền `collapsed`) xếp dọc gọn trong chân sidebar ngay trên `MenuUserInfo` (hoạt động mượt ở cả trạng thái mở rộng lẫn thu gọn).
  - *Tác dụng:* Đảm bảo nút đổi ngôn ngữ luôn dễ tiếp cận ở cả 2 chế độ bố cục `Mix` và `Side`, trên cả desktop lẫn mobile.

- [x] **Tích hợp `LanguageSwitcher` vào `AuthLayout` (`src/layouts/auth-layout.tsx`)**
  - *Công việc:* Đặt `LanguageSwitcher` (`placement={LanguageSwitcherPlacement.AUTH}`) tại góc trên-phải của panel `<main>` (`relative`, có `pt-16` trên mobile tránh chồng lấn form).
  - *Tác dụng:* Khách truy cập trang Login / Register / Forgot Password có thể đổi giữa Tiếng Anh và Tiếng Việt trước khi đăng nhập.

- [x] **Tạo `LanguageSelector` (`src/pages/settings/components/language-selector.tsx`) & tích hợp vào `SettingsPage`**
  - *Công việc:*
    - Tạo component `LanguageSelector` dùng `useTranslation(I18N_NAMESPACES.SETTINGS)` với tiêu đề, mô tả ngắn và 2 thẻ chọn `English` / `Tiếng Việt` (vòng check bên trái, tên + mã `EN`/`VI` + mô tả ngắn bên phải).
    - Tích hợp `ProCard` chứa `LanguageSelector` vào `src/pages/settings/settings.tsx` đảm bảo tổng thể trang Cài đặt vẫn thoáng, gọn gàng trên desktop và mobile.
  - *Tác dụng:* Tập trung đầy đủ tùy chỉnh cá nhân hóa (Ngôn ngữ, Giao diện, Màu chủ đạo, Bố cục, Thông báo) trong cùng trang Cài đặt.

---

## 4. Danh sách file đã tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/constants/layout.constant.ts` | Bổ sung `LanguageSwitcherPlacement` |
| Mới | `src/components/layout/language-switcher.tsx` | Nút & dropdown đổi ngôn ngữ dùng chung (Header / Sider / Auth) |
| Sửa | `src/layouts/main-layout.tsx` | Gắn `LanguageSwitcher` cho chế độ `Mix`, `Side` và mobile |
| Sửa | `src/layouts/auth-layout.tsx` | Gắn `LanguageSwitcher` ở góc trên-phải trang Auth |
| Mới | `src/pages/settings/components/language-selector.tsx` | Khối chọn ngôn ngữ trong trang Cài đặt |
| Sửa | `src/pages/settings/settings.tsx` | Tích hợp `ProCard` chứa `LanguageSelector` |

---

## 5. Tiêu chí hoàn thành Phase 3

- [x] Đổi ngôn ngữ ở Header, Sidebar (cả lúc mở rộng & thu gọn), trang Auth và trang Cài đặt đều đồng bộ qua chung Redux `localeChanged`.
- [ ] Kiểm tra trực quan cả Light & Dark mode, đổi nhiều `colorPrimary` khác nhau, kiểm tra trên mobile (`375px`) và desktop (`1280px`, `1920px`) *(kiểm chứng trên trình duyệt cùng toàn bộ UI sau khi xong Phase 4 tại Phase 5)*.
- [x] `yarn lint` (0 warnings, 0 errors trên 112 files) và `yarn build` (`tsc -b && vite build`) pass với 0 lỗi.
