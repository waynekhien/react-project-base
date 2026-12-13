# Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End Google (FE ↔ BE)

- **Trạng thái:** `[x]` Đã hoàn thành đồng bộ i18n, Theme/Responsive & kiểm chứng build (chờ xác nhận E2E trực tiếp với tài khoản Google trên trình duyệt)
- **Quay lại:** [Tổng quan & Tiến độ Google OAuth FE](./overview.md)

---

## 1. Mục tiêu

Đồng bộ 1-1 toàn bộ từ điển song ngữ `en` / `vi` cho OAuth & Thiết lập mật khẩu, kiểm chứng giao diện Light/Dark/System + `colorPrimary` + Responsive, và kiểm thử End-to-End trọn bộ kịch bản Google OAuth giữa `react-project-base` và `nest-base`.

---

## 2. Quy tắc & Ràng buộc kỹ thuật

- Tuân thủ [.agents/rules/i18n.md](../../../.agents/rules/i18n.md): 100% keys khớp 1-1 giữa `src/locales/en/` và `src/locales/vi/`; dùng `const { t: translate } = useTranslation(...)`.
- Tuân thủ [AGENTS.md](../../../AGENTS.md): không tạo file test, 0 `any`, không nuốt lỗi, không dùng `dark:*` hay màu palette thô, 1 component / file (`rfce`).

---

## 3. Checklist đầu việc chi tiết

### 3.1. Đồng bộ Từ điển Đa ngôn ngữ (`src/locales/{en,vi}/`)
- [x] **`common.json` (`en` / `vi`):** Thêm `routes.oauthCallback`.
- [x] **`auth.json` (`en` / `vi`):** Thêm nhóm `oauth`: `processingTitle`, `processingSubtitle`, `errorTitle`, `backToLogin`, `backToAccount`, và đầy đủ bản đồ `oauth.errors.*` cho toàn bộ whitelist `errorCode` (`oauth_access_denied`, `oauth_invalid_state`, `oauth_email_not_verified`, `oauth_email_already_registered`, `oauth_account_already_linked`, `oauth_provider_already_linked`, `oauth_provider_not_configured`, `oauth_unsupported_provider`, `oauth_provider_error`, `invalid_oauth_exchange_code`, `user_deactivated`, `default`).
- [x] **`account.json` (`en` / `vi`):**
  - Nhóm `connected`: `connected`, `connectedAt` (`{{date}}`), `unlink`, `unavailable`, `linkSuccess` (`{{provider}}`), `unlinkSuccess` (`{{provider}}`), `unlinkConfirmTitle` (`{{provider}}`), `unlinkConfirmSubtitle` (`{{provider}}`), `cannotUnlinkLastTooltip`.
  - Nhóm `security`: `setPasswordTitle`, `setPasswordSubtitle`, `setPasswordNotice`, `setPasswordButton`, `setPasswordSuccess`.

### 3.2. Kiểm chứng Giao diện, Theme & Responsive
- [x] Kiểm tra Light / Dark / System mode và đổi `colorPrimary` trên `GoogleAuthButton`, `/auth/oauth/callback` (`PageLoading` & `OAuthCallbackError`), `AccountConnectedAccountsCard` (`Tag`, `Tooltip`, `ConfirmModal`) và `AccountSetPasswordCard`.
- [x] Kiểm tra Responsive trên Mobile (`375px`), Tablet (`768px`) và Desktop (`>= 1024px`) — đảm bảo email Google dài được `truncate` đẹp không tràn khung.

### 3.3. Kiểm chứng End-to-End Google (FE ↔ BE)
- [ ] **Đăng ký mới bằng Google:** Bấm nút Google → xác nhận → `/auth/oauth/callback` gửi đúng **1** request `POST /auth/oauth/exchange` (dưới `<StrictMode>`) → về `/`, `F5` giữ nguyên phiên.
- [ ] **Đăng nhập lại bằng Google:** Truy cập trực tiếp vào user hiện hữu.
- [ ] **Chống Pre-Account Takeover:** User local chưa xác minh đăng nhập Google cùng email → hiển thị `OAuthCallbackError` có hướng dẫn rõ ràng.
- [ ] **Hủy trên màn hình consent Google:** Quay về `/auth/login` (hoặc `/account` khi đang link) kèm toast nhẹ.
- [ ] **Liên kết, Thiết lập mật khẩu & Hủy liên kết trên `/account`:**
  - User Google-only: nút Hủy liên kết bị disable kèm `Tooltip` → đặt mật khẩu tại tab Bảo mật → card chuyển sang Đổi mật khẩu → quay lại tab Tài khoản hủy liên kết Google qua `ConfirmModal` thành công → đăng xuất và đăng nhập lại bằng mật khẩu vừa đặt.
- [ ] **Đa tab & Đa ngôn ngữ:** Đăng nhập Google ở Tab 1 → Tab 2 tự đồng bộ qua `BroadcastChannel`; chuyển `en` ↔ `vi` → toàn bộ chuỗi OAuth, lỗi callback và lỗi validate form Thiết lập mật khẩu đổi ngôn ngữ tức thì.

### 3.4. Rà soát Chất lượng Mã nguồn
- [x] Kiểm tra 0 `any`, 0 `catch` rỗng, 0 `console.log`, 1 component/file (`rfce`), không import `dayjs` trực tiếp.
- [x] Chạy `yarn lint` (`0 warnings, 0 errors`) và `yarn build` (`tsc -b && vite build`) sạch.
- [x] Cập nhật trạng thái `[x]` trong [overview.md](./overview.md) và `phase-1.md` → `phase-5.md`.

---

## 4. Tiêu chí hoàn tất Google OAuth FE (Definition of Done)

- [x] Toàn bộ 5 Phase trong [overview.md](./overview.md) đạt trạng thái `[x]`.
- [ ] Tất cả kịch bản E2E Google FE ↔ BE vượt qua không lỗi console/network.
- [x] `yarn lint` và `yarn build` thoát với mã `0`.
