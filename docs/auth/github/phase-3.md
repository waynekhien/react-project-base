# Phase 3 — Kiểm chứng Theme (Icon đơn sắc), i18n (`en` / `vi`) & End-to-End GitHub (FE ↔ BE)

- **Trạng thái:** `[x]` Đã hoàn thành kiểm chứng Theme/Icon đơn sắc, i18n, lint & build (chờ xác nhận E2E trực tiếp với tài khoản GitHub trên trình duyệt)
- **Quay lại:** [Tổng quan & Tiến độ GitHub OAuth FE](./overview.md)

---

## 1. Mục tiêu

Kiểm chứng toàn diện chất lượng giao diện (đặc biệt độ tương phản icon GitHub đơn sắc trên Light/Dark mode), đa ngôn ngữ (`en` / `vi`), và toàn bộ kịch bản End-to-End GitHub giữa `react-project-base` (FE) và `nest-base` (BE).

---

## 2. Checklist đầu việc chi tiết

### 2.1. Kiểm chứng Giao diện, Theme & Responsive
- [x] **Icon đơn sắc GitHub (`isMonochromeIcon`) trên Light / Dark / System mode & 8 màu `colorPrimary`:**
  - Kiểm tra `GithubAuthButton` trên `/auth/login` và `/auth/register`.
  - Kiểm tra dòng GitHub trong `AccountConnectedAccountsCard` trên `/account`.
  - Đảm bảo không bị mất tương phản (icon đen chìm trên nền tối) ở Dark Mode và không dùng lớp `dark:*` thô.
- [x] **Responsive trên Mobile (`375px`), Tablet (`768px`) và Desktop (`>= 1024px`):**
  - Kiểm tra nút Google + GitHub xếp dọc đều đẹp trên `/auth/login` & `/auth/register`, không tràn ngang với địa chỉ email GitHub dài trên `/account` (kể cả dạng `123456+username@users.noreply.github.com`).

### 2.2. Kiểm chứng Đa ngôn ngữ (`en` / `vi`)
- [x] Rà soát 100% nhãn GitHub trên cả Tiếng Anh (`en`) và Tiếng Việt (`vi`):
  - `auth.json`: `social.githubLogin`, `social.githubRegister`, và nhóm `oauth.errors.*` (`oauth_access_denied`, `oauth_email_not_verified`, `oauth_email_already_registered`, `oauth_account_already_linked`...).
  - `account.json`: toast `connected.linkSuccess` / `connected.unlinkSuccess`, `ConfirmModal` `unlinkConfirmTitle` / `unlinkConfirmSubtitle` với `{{provider}} = "GitHub"`.

### 2.3. Kiểm chứng End-to-End GitHub (FE ↔ BE)
- [ ] **Đăng ký mới bằng GitHub (tài khoản công khai email & tài khoản bật ẩn email private):**
  - Bấm "Đăng nhập bằng GitHub" → xác nhận → `/auth/oauth/callback` chỉ phát **1** request `POST /auth/oauth/exchange` (dưới `<StrictMode>`) → chuyển về `/`, `F5` giữ phiên.
  - Kiểm tra `/account`: tab Tài khoản hiện GitHub đã liên kết; tab Bảo mật hiện form **Thiết lập mật khẩu**.
- [ ] **Đăng nhập lại bằng GitHub:** Đăng nhập thẳng vào tài khoản cũ.
- [ ] **Hủy cấp quyền (Cancel) trên GitHub:** Quay về `/auth/login` (hoặc `/account` nếu đang link) kèm toast nhẹ.
- [ ] **Tài khoản GitHub chưa xác minh email (`oauth_email_not_verified`):** Hiển thị `OAuthCallbackError` rõ ràng kèm nút quay về `/auth/login`.
- [ ] **Trùng email với tài khoản local chưa xác minh (`oauth_email_already_registered`):** Hiển thị `OAuthCallbackError` hướng dẫn đăng nhập bằng mật khẩu rồi liên kết trong `/account`.
- [ ] **Tự động gộp an toàn với tài khoản Google cùng email đã xác minh:** Đăng nhập bằng GitHub vào thẳng tài khoản đã tạo bằng Google, `/account` hiển thị cả Google và GitHub đều đã liên kết.
- [ ] **Liên kết, Thiết lập mật khẩu & Hủy liên kết đa Provider trên `/account`:**
  - User GitHub-only (`hasPassword: false`) không gỡ được GitHub (nút disable + `Tooltip`) → liên kết thêm Google → cả 2 nút Hủy liên kết mở khóa → gỡ GitHub qua `ConfirmModal` thành công → nút Hủy liên kết Google tự khóa lại.
  - User GitHub-only đặt mật khẩu ở tab Bảo mật → card chuyển sang Đổi mật khẩu → gỡ GitHub thành công và đăng nhập lại bằng email + mật khẩu mới.
- [ ] **Đồng bộ Đa tab (`BroadcastChannel`):** Đăng nhập GitHub ở Tab 1 → Tab 2 tự cập nhật trạng thái đăng nhập.

### 2.4. Rà soát Chất lượng Mã nguồn
- [x] Kiểm tra 0 `any`, 0 `catch` nuốt lỗi, 0 `console.log`, đúng `AGENTS.md` và `.agents/rules/*`.
- [x] Chạy `yarn lint` (`0 warnings, 0 errors`) và `yarn build` (`tsc -b && vite build`) sạch.
- [x] Cập nhật trạng thái `[x]` trong [overview.md](./overview.md) và `phase-1.md` → `phase-3.md`.

---

## 3. Tiêu chí hoàn tất GitHub OAuth FE (Definition of Done)

- [x] Toàn bộ 3 Phase trong [overview.md](./overview.md) đạt trạng thái `[x]`.
- [ ] Tất cả kịch bản E2E GitHub & đa provider Google + GitHub vượt qua ổn định.
- [x] `yarn lint` và `yarn build` thoát với mã `0`.
