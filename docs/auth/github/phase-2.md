# Phase 2 — Liên kết & Hủy liên kết GitHub trên `/account` (Hỗ trợ đa Provider Google + GitHub)

- **Trạng thái:** `[x]` Đã hoàn thành và kiểm chứng
- **Quay lại:** [Tổng quan & Tiến độ GitHub OAuth FE](./overview.md)

---

## 1. Mục tiêu

Hoàn thiện trải nghiệm liên kết và hủy liên kết GitHub trên trang Hồ sơ tài khoản (`/account`), xử lý sạch các tình huống đặc thù của GitHub (như `providerEmail === null` khi người dùng không có email công khai/verified lúc liên kết) và đảm bảo trải nghiệm đa nhà cung cấp mượt mà khi người dùng liên kết đồng thời cả Google và GitHub.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- Tận dụng 100% kiến trúc `AccountConnectedAccountsCard` & `AccountConnectedAccountItem` đã xây dựng trong Phase 4 của [docs/auth/google/phase-4.md](../google/phase-4.md).
- **Quy tắc hiển thị email khi `providerEmail === null`:** Đối với GitHub, trong luồng `link` người dùng có thể liên kết mà không có email verified nào được trả về → `AccountConnectedAccountItem` fallback hiển thị nhãn `connected.connected` kèm ngày liên kết (format qua `src/lib/date.ts` & `DATE_FORMATS.DISPLAY_DATE`), không hiển thị chuỗi rỗng hay `"null"`.
- **Quy tắc `canUnlink` đa nhà cung cấp:**
  - `canUnlink = hasPassword || connectedAccounts.length > 1`.
  - Khi user OAuth-only (`hasPassword: false`) đã liên kết **cả Google và GitHub** (`connectedAccounts.length === 2`), cả 2 nút **Hủy liên kết** đều mở khóa để user gỡ 1 trong 2; ngay sau khi gỡ thành công 1 provider (`connectedAccounts.length === 1`), provider còn lại lập tức chuyển sang `disabled` kèm `Tooltip` giải thích.

---

## 3. Checklist đầu việc chi tiết

- [x] **Xác minh cấu hình GitHub trong `src/constants/account.constant.ts`**
  - *Công việc:* Đảm bảo item GitHub trong `CONNECTED_ACCOUNT_ITEMS` dùng đúng `id: OAuthProvider.GITHUB`, `name: 'GitHub'`, `iconSrc: AUTH_SOCIAL_ICONS.GITHUB`, `isMonochromeIcon: true`.
- [x] **Xác minh fallback hiển thị trong `AccountConnectedAccountItem` (`src/pages/account/components/account-connected-account-item.tsx`)**
  - *Công việc:* Kiểm tra khi `connectedAccount.email === null` sẽ hiển thị nhãn `connected.connected` + ngày liên kết sạch sẽ; khi có `email` sẽ hiển thị `email` (có `truncate`) + ngày liên kết.
- [x] **Xác minh `OAuthCallbackPage` (`src/pages/auth/oauth-callback.tsx`) cho nhánh `intent=link&provider=github&status=linked`**
  - *Công việc:* Bảo đảm helper chuyển đổi `OAuthProvider` → tên hiển thị (`Google` / `GitHub` lấy từ `CONNECTED_ACCOUNT_ITEMS`, không hardcode chuỗi) hiển thị đúng `"GitHub"` trong toast liên kết thành công (`account:connected.linkSuccess`).
- [x] **Kiểm chứng kịch bản đa nhà cung cấp (Google + GitHub) trên `AccountConnectedAccountsCard`**
  - *Công việc:*
    - Liên kết GitHub vào tài khoản đã có sẵn Google (`hasPassword: false`) → cả 2 đều hiện đã liên kết và mở khóa nút **Hủy liên kết**.
    - Mở `ConfirmModal` hủy liên kết GitHub (tiêu đề/mô tả nội suy đúng `"GitHub"`) → sau khi xóa thành công (`204`), Google tự động khóa nút hủy kèm `Tooltip`.
    - Thử liên kết tài khoản GitHub đã thuộc user khác → quay về `/auth/oauth/callback` hiển thị `OAuthCallbackError` (`oauth_account_already_linked`) kèm nút quay lại `/account`.

---

## 4. Danh sách file rà soát / điều chỉnh (nếu cần)

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Rà soát | `src/constants/account.constant.ts` | Khớp `OAuthProvider.GITHUB` và metadata hiển thị `GitHub` |
| Rà soát | `src/pages/account/components/account-connected-account-item.tsx` | Fallback hiển thị khi `connectedAccount.email === null` |
| Rà soát | `src/pages/account/components/account-connected-accounts-card.tsx` | Luồng `link`/`unlink` và `ConfirmModal` cho `GitHub` |
| Rà soát | `src/pages/auth/oauth-callback.tsx` | Nội suy tên `GitHub` trong toast `intent=link&status=linked` |

---

## 5. Tiêu chí hoàn thành Phase 2

- [x] Dòng GitHub trên `/account` hiển thị chính xác cả khi có `email` lẫn khi `email === null`.
- [x] Liên kết và hủy liên kết GitHub hoạt động trơn tru, `ConfirmModal` & toast hiển thị đúng tên `GitHub`.
- [x] Trạng thái `canUnlink` tự động mở/khóa chính xác khi kết hợp Google + GitHub trên tài khoản `hasPassword: false`.
- [x] `yarn lint` và `yarn build` pass với `0 warnings, 0 errors`.
