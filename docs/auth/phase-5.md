# Phase 5 — Kiểm chứng End-to-End, Đồng bộ Theme/Responsive & Hardening FE

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module Auth](./overview.md)

---

## 1. Mục tiêu

Kiểm chứng toàn diện luồng tích hợp giữa `react-project-base` (FE) và `nest-base` (BE) trên các tình huống thực tế và kịch bản biên (concurrency, token rotation, account deactivation, rate limit, validation error), đảm bảo chất lượng UI/UX theo `DESIGN.md` và tuân thủ 100% quy tắc mã nguồn trong `AGENTS.md`.

---

## 2. Checklist đầu việc chi tiết

### 2.1. Kiểm chứng tích hợp End-to-End (FE ↔ BE)
- [ ] **Luồng Đăng ký & Đăng nhập chuẩn**
  - Đăng ký tài khoản mới có đầy đủ `name`, `email`, `password`, `gender`, `phone`, `description` → nhận `201`, tự vào `/` và hiển thị tên trên `HeaderUserMenu`.
  - Đăng xuất (`POST /auth/logout`), đăng nhập lại (`POST /auth/login`) → nhận `200`, điều hướng về đúng trang trước đó (`state.from`) hoặc `/`.
  - Đăng ký tài khoản chỉ nhập các trường bắt buộc (bỏ trống `gender`, `phone`, `description`) → không lỗi `422`, dữ liệu trên `/account` hiển thị trống gọn gàng.
- [ ] **Luồng Cập nhật hồ sơ & Đổi mật khẩu**
  - Sửa `name`, `gender`, `phone`, `description` trên `/account` → gọi `PATCH /auth/me` (`200`), kiểm tra cache cập nhật tức thì trên `HeaderUserMenu` và sau khi `F5`.
  - Xóa `gender`, `phone`, `description` về `null` → kiểm tra request payload gửi `null` và sau khi `F5` vẫn là rỗng.
  - Đổi mật khẩu → kiểm tra `204`, tự dọn phiên về `/auth/login`, đăng nhập lại bằng mật khẩu mới thành công.
- [ ] **Luồng Single-Flight Refresh Token Rotation**
  - Mô phỏng `accessToken` hết hạn (hoặc đặt TTL ngắn khi test dev) và kích hoạt đồng thời nhiều request cần xác thực.
  - Kiểm tra tab Network: chỉ phát **duy nhất 1** request `POST /api/v1/auth/refresh`, các request đang chờ được replay bằng token mới và trả về `200` (không kích hoạt Reuse Detection của BE).
- [ ] **Luồng lỗi & kịch bản biên**
  - `401 invalid_credentials`: sai email hoặc mật khẩu khi đăng nhập → hiển thị `<Alert>` đúng thông điệp, không trigger refresh token.
  - `409 user_already_exists`: đăng ký trùng email → gắn lỗi trực tiếp dưới ô `email`.
  - `403 user_deactivated`: khóa tài khoản từ phía DB/Admin (`isActive = false`) khi user đang mở app → request tiếp theo nhận `403`, dọn phiên và chuyển về `/auth/login` kèm thông báo tài khoản đã bị vô hiệu hóa.
  - `422 request_payload_validation_error`: kiểm chứng hiển thị lỗi theo từng field khi có `details` và fallback thông báo tổng quát khi `details` bị ẩn (`NODE_ENV=production`).
  - `429 too_many_requests`: gửi vượt ngưỡng trên `/auth/login` (10/phút), `/auth/register` (5/phút), `/auth/change-password` (5/phút) → hiển thị thông báo giới hạn tần suất thân thiện, nút submit được mở lại sạch sẽ.

### 2.2. Kiểm chứng Giao diện, Theme, Responsive & Accessibility
- [ ] **Đồng bộ Light / Dark / System & `colorPrimary`**
  - Chuyển qua lại Light / Dark / System mode và thay đổi `colorPrimary` trong `/settings` → xác nhận `/auth/login`, `/auth/register`, `HeaderUserMenu`, `/account` (cả `<ProCard>`, `<Alert>`, `<Select>`, `<Modal>`) hiển thị độ tương phản sắc nét, không bị nền trắng/chữ chìm.
  - Xác nhận minh họa `AuthIllustration` trên `/auth/login` và `/auth/register` đổi màu khớp `colorPrimary` và Dark mode.
- [ ] **Responsive trên 3 ngưỡng màn hình**
  - Mobile (`< 768px`): ẩn cột minh họa `AuthLayout`, form Auth căn giữa đẹp không tràn ngang; header `MainLayout` hiển thị `HeaderUserMenu` gọn gàng; `/account` xếp dọc sạch sẽ.
  - Tablet (`768px – 1023px`) & Desktop (`>= 1024px`): chia 50/50 chuẩn ở `AuthLayout`; hoạt động ổn định trên cả 3 chế độ `Mix`, `Side`, `Top` của `ProLayout`.
- [ ] **Accessibility & UX chi tiết**
  - Mọi `<button>` có `type` rõ ràng (`button` / `submit`).
  - Các input có `autoComplete` chuẩn (`email`, `name`, `tel`, `current-password`, `new-password`).
  - Toàn bộ thao tác submit hỗ trợ nhấn phím `Enter` và khóa double-submit khi `isPending`.

### 2.3. Rà soát chất lượng mã nguồn & Quy tắc dự án
- [ ] Kiểm tra không có `any` (`: any`, `as any`, `Record<string, any>`) trong toàn bộ file mới/sửa.
- [ ] Kiểm tra không có khối `catch` rỗng hoặc nuốt lỗi; không bỏ quên `console.log`.
- [ ] Kiểm tra mỗi file `.tsx` chỉ chứa đúng 1 function component (`rfce`, `export default`) và toàn bộ file đặt tên `kebab-case`.
- [ ] Kiểm tra không dùng màu palette thô (`bg-white`, `text-slate-*`) hay `dark:*` trong JSX; không import trực tiếp `useDispatch`/`useSelector` từ `'react-redux'`.
- [ ] Chạy kiểm tra công cụ tự động:
  - `yarn lint` (`oxlint`) → `0 warnings, 0 errors`
  - `yarn build` (`tsc -b && vite build`) → build sạch, không lỗi type
- [ ] Cập nhật trạng thái `[x]` đầy đủ trong [overview.md](./overview.md) và từng file `phase-1.md` → `phase-5.md` sau khi hoàn thành.

---

## 3. Tiêu chí hoàn tất toàn bộ Module Auth (Definition of Done)

- [ ] Toàn bộ 5 Phase trong [overview.md](./overview.md) đều đạt trạng thái `[x]`.
- [ ] Tất cả kịch bản End-to-End FE ↔ BE vượt qua không có lỗi console/network ngoài dự kiến.
- [ ] `yarn lint` và `yarn build` đều thoát với mã `0`.
