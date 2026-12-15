# Phase 5 — Đa ngôn ngữ (`en` / `vi`), Theme/Responsive & Kiểm chứng End-to-End (FE ↔ BE)

- **Trạng thái:** `[ ]` Chưa thực hiện
- **Quay lại:** [Tổng quan & Tiến độ Module Roles](./overview.md)

---

## 1. Mục tiêu

Hoàn thiện 100% bộ từ điển song ngữ Tiếng Anh (`en` — mặc định) và Tiếng Việt (`vi`) cho module Roles theo chuẩn `.agents/rules/i18n.md`, kiểm chứng tương thích giao diện trên mọi chế độ Theme & kích thước màn hình, và kiểm thử tích hợp End-to-End toàn bộ các kịch bản RBAC với Backend `nest-base`.

---

## 2. Quyết định thiết kế & Ràng buộc kỹ thuật

- **Tách namespace riêng `roles` (`I18N_NAMESPACES.ROLES`):**
  - Toàn bộ chuỗi giao diện của trang `/roles`, `RoleTable`, `RoleToolbar`, `RoleDetailDrawer`, `RoleFormDrawer`, `RolePermissionMatrix`, nhãn nhóm module quyền và modal xóa đặt trong `src/locales/en/roles.json` và `src/locales/vi/roles.json`.
  - Toàn bộ chuỗi validate client cho Zod (`roleCodeRequired`, `roleCodeMaxLength`, `roleCodeInvalid`, `roleNameRequired`, `roleNameMaxLength`) đặt vào `src/locales/en/validation.json` và `src/locales/vi/validation.json`.
  - Ràng buộc `VI_RESOURCES: LocaleResourceBundle` trong `src/lib/i18n.ts` và `CustomTypeOptions` trong `src/types/i18next.d.ts` tự động kiểm tra khớp 1-1 key ở thời điểm biên dịch `tsc -b`.
- **Không viết tắt hàm dịch (`.agents/rules/i18n.md` Rule 2):** Mọi component/hook dùng `const { t: translate } = useTranslation(I18N_NAMESPACES.ROLES)` (hoặc `translateCommon`, `translateValidation`), tuyệt đối không dùng biến đơn `t`.
- **Tên nhóm quyền có fallback động:** Khai báo nhãn dịch chuẩn trong `roles.json` cho các nhóm đã biết (`permissions.modules.users`, `permissions.modules.roles`, `permissions.modules.permissions`, `permissions.modules.other`). Nếu BE mở rộng thêm nhóm mới (ví dụ `billing.*`), fallback tự hiển thị tên module viết hoa chữ cái đầu thay vì hiện raw key i18n.
- **Không tạo file test tự động (`AGENTS.md` Rule 9):** Không thêm `*.test.ts(x)` hay `*.spec.ts(x)`; kiểm chứng bằng `yarn lint`, `yarn build` và kiểm thử thực tế trên trình duyệt kết nối `nest-base`.

---

## 3. Checklist đầu việc chi tiết

### 3.1. Đăng ký Namespace & Từ điển song ngữ (`en` / `vi`)
- [ ] **Cập nhật `src/constants/i18n.constant.ts` và `src/lib/i18n.ts`**
  - *Công việc:*
    - Thêm `ROLES: 'roles'` vào `I18N_NAMESPACES`.
    - Import `enRoles` từ `../locales/en/roles.json` và `viRoles` từ `../locales/vi/roles.json`, đăng ký vào `EN_RESOURCES` và `VI_RESOURCES`.
    - Kiểm tra `src/types/i18next.d.ts` tự động kế thừa namespace `roles` từ `(typeof I18N_RESOURCES)['en']`.
- [ ] **Tạo `src/locales/en/roles.json` và `src/locales/vi/roles.json`**
  - *Công việc:* Bao phủ đầy đủ và khớp 1-1 mọi keys & placeholders (`{{count}}`, `{{selected}}`, `{{total}}`, `{{name}}`, `{{code}}`, `{{max}}`):
    - `actions`: `create`, `edit`, `view`, `delete`, `refresh`, `resetFilters`, `selectAll`, `deselectAll`, `saveChanges`
    - `filters`: `searchPlaceholder`, `searchAriaLabel`, `typeAll`, `typeSystem`, `typeCustom`
    - `types`: `system`, `custom`
    - `table`: cột `role`, `type`, `description`, `permissions`, `updatedAt`, `actions`, `permissionCount`, `noDescription`, `noPermissions`, `systemDeleteTooltip`, `emptyTitle`, `emptyFilteredDescription`
    - `detail`: tiêu đề Drawer, nhãn metadata (`code`, `type`, `description`, `createdAt`, `updatedAt`, `assignedPermissions`), thông báo `adminSystemNotice`, `userDefaultNotice`, `emptyPermissions`
    - `form`: `createTitle`, `editTitle`, `codeLabel`, `codePlaceholder`, `codeHelp`, `codeReadonlyHint`, `nameLabel`, `namePlaceholder`, `descriptionLabel`, `descriptionPlaceholder`, `permissionsLabel`, `permissionsSearchPlaceholder`, `adminPermissionsLockedNotice`, `missingPermissionsReadNotice`, `permissionsLoadError`
    - `permissions.modules`: `users`, `roles`, `permissions`, `other`
    - `deleteModal`: `title`, `subtitle` *(nhắc rõ việc tự động gỡ vai trò khỏi người dùng đang gán)*, `confirmText`, `success`
- [ ] **Cập nhật `src/locales/en/validation.json` và `src/locales/vi/validation.json`**
  - *Công việc:* Thêm 5 keys validate role khớp 1-1 với BE `nest-base`:
    - `roleCodeRequired`
    - `roleCodeMaxLength` (`{{max}}`)
    - `roleCodeInvalid`
    - `roleNameRequired`
    - `roleNameMaxLength` (`{{max}}`)
- [ ] **Cập nhật `.agents/rules/i18n.md` (nếu cần)**
  - *Công việc:* Bổ sung mô tả namespace `roles.json` vào danh sách namespaces trong `.agents/rules/i18n.md` để giữ tài liệu dự án luôn đồng bộ.

### 3.2. Chuẩn bị tài khoản `admin` trên Local để kiểm thử End-to-End
> **Lưu ý Backend:** Migration `1796132208914-add-rbac-roles-and-permissions.ts` của `nest-base` đã seed sẵn 2 vai trò (`admin`, `user`) và 9 quyền, **chưa seed tài khoản người dùng `admin` mặc định** (mọi tài khoản đăng ký mới qua `/auth/register` hoặc OAuth đều nhận vai trò mặc định `user`).
- [ ] **Cấp vai trò `admin` cho 1 tài khoản test trong PostgreSQL local**
  - Đăng ký 1 tài khoản bình thường trên `/auth/register` (ví dụ `admin@example.com`), sau đó chạy câu lệnh SQL sau vào DB `nest-base`:
    ```sql
    INSERT INTO "user_roles" ("userId", "roleId")
    SELECT u."id", r."id"
    FROM "users" u
    JOIN "roles" r ON r."code" = 'admin'
    WHERE u."email" = 'admin@example.com'
    ON CONFLICT DO NOTHING;
    ```
  - Tải lại trang FE (hoặc gọi lại `GET /auth/me`): tài khoản lập tức nhận đủ `roles: ['admin', 'user']` và toàn bộ 9 quyền.

### 3.3. Checklist kiểm thử End-to-End (FE ↔ BE `nest-base`)
- [ ] **Kịch bản 1 — Tài khoản `user` thường (`permissions: []`):**
  - Sidebar & `MenuSearchDialog` không hiển thị mục `Roles` và `User management`.
  - Gõ trực tiếp `/roles` hoặc `/users` hiển thị màn hình `403 Access denied` với nút `Back to home`.
- [ ] **Kịch bản 2 — Tài khoản `admin` xem & lọc danh sách `/roles`:**
  - Hiển thị đủ `admin`, `user` (nhãn `Hệ thống`) và các vai trò tùy chỉnh.
  - Tìm kiếm theo tên / mã / mô tả (có dấu & không dấu tiếng Việt) + lọc `Hệ thống` / `Tùy chỉnh` đồng bộ URL `?q=...&type=...` và giữ nguyên sau F5.
  - Mở `RoleDetailDrawer` xem chi tiết từng vai trò, quyền được gom nhóm rõ ràng theo `users` / `roles` / `permissions`.
- [ ] **Kịch bản 3 — Tạo mới vai trò tùy chỉnh (`POST /admin/roles`):**
  - Validate client bắt đủ: để trống `code`/`name`, `code` chứa chữ hoa hoặc khoảng trắng/ký tự lạ, vượt quá 50/100 ký tự.
  - Tạo vai trò mới (ví dụ `editor`, chọn `users.read`, `roles.read`) → `201 Created`, toast đúng ngôn ngữ `Accept-Language`, bảng cập nhật ngay.
  - Thử tạo lại trùng `code: 'editor'` → `409 role_already_exists` gắn lỗi ngay dưới ô `code`.
- [ ] **Kịch bản 4 — Chỉnh sửa vai trò (`PATCH /admin/roles/:id`):**
  - Sửa custom role `editor`: đổi tên, xóa trắng mô tả (gửi `description: null`), bật/tắt nhóm quyền qua checkbox `indeterminate` → `200 OK`, không gửi `code` trong Network payload.
  - Sửa system role **`admin`**: phần ma trận quyền khóa read-only + có banner giải thích; đổi `name` / `description` → Network payload **không có `permissionCodes`**, BE trả `200 OK`.
  - Sửa system role **`user`**: sửa được cả `name`, `description` và `permissionCodes` → `200 OK`.
- [ ] **Kịch bản 5 — Xóa vai trò (`DELETE /admin/roles/:id`):**
  - Nút Xóa bị disable kèm tooltip với `admin` và `user`.
  - Bấm Xóa custom role `editor` → mở `ConfirmModal` màu danger cảnh báo tự gỡ khỏi người dùng đang mang vai trò → xác nhận → `204 No Content`, dòng biến mất khỏi bảng và đóng Drawer chi tiết nếu đang mở.
- [ ] **Kịch bản 6 — Quyền hỗn hợp (Custom Role):**
  - Tạo 1 tài khoản mang custom role chỉ có `roles.read` + `roles.update` (**không có** `permissions.read`, `roles.create`, `roles.delete`):
    - Thấy menu `Roles` và bảng vai trò, **ẩn** nút Tạo mới & nút Xóa, **hiện** nút Chỉnh sửa.
    - Mở Drawer chỉnh sửa không gọi `/admin/roles/permissions` (không bị lỗi `403`), hiện banner thiếu `permissions.read`, vẫn cập nhật được `name` & `description` mà không làm mất quyền hiện tại của vai trò.
- [ ] **Kịch bản 7 — Đa ngôn ngữ, Theme & Responsive:**
  - Chuyển đổi `en` ↔ `vi` tức thì trên trang `/roles`, trong `RoleDetailDrawer`, `RoleFormDrawer` (kể cả đang có lỗi validate client) và `ConfirmModal`; kiểm tra toast từ BE trả đúng ngôn ngữ theo `Accept-Language`.
  - Kiểm tra Light Mode, Dark Mode, System Mode và các màu `colorPrimary` (kể cả màu sáng/đậm): tương phản chữ, viền, checkbox `indeterminate`, `Tag`, `Alert`, `ErrorState` 403 đều rõ nét.
  - Kiểm tra responsive trên Mobile (`375px`), Tablet (`768px`) và Desktop (`1280px+`): bảng cuộn ngang gọn gàng, thanh lọc tự xuống dòng đẹp, Drawer không tràn chiều ngang màn hình.

### 3.4. Kiểm chứng chất lượng mã nguồn
- [ ] Chạy `yarn lint` → `0 warnings, 0 errors`.
- [ ] Chạy `yarn build` (`tsc -b && vite build`) → thành công, không lỗi TypeScript.
- [ ] Rà soát toàn bộ checklist [AGENTS.md](../../AGENTS.md): không `any`, không `dark:*` hay màu palette thô, `1 component / 1 file` (`rfce`), tên file `kebab-case`, không import trực tiếp `dayjs`, không dùng `Form.useForm()`, không tạo file test ngoài yêu cầu.

---

## 4. Danh sách file dự kiến tạo mới / chỉnh sửa

| Loại | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Sửa | `src/constants/i18n.constant.ts` | Thêm `I18N_NAMESPACES.ROLES = 'roles'` |
| Sửa | `src/lib/i18n.ts` | Đăng ký `enRoles` và `viRoles` vào `EN_RESOURCES` / `VI_RESOURCES` |
| Mới | `src/locales/en/roles.json` | Bộ từ điển Tiếng Anh cho module Roles |
| Mới | `src/locales/vi/roles.json` | Bộ từ điển Tiếng Việt cho module Roles (khớp 1-1 với `en`) |
| Sửa | `src/locales/en/validation.json` | Thêm 5 key validate role bằng Tiếng Anh |
| Sửa | `src/locales/vi/validation.json` | Thêm 5 key validate role bằng Tiếng Việt |
| Sửa | `.agents/rules/i18n.md` | Cập nhật danh mục namespace thêm `roles.json` |

---

## 5. Tiêu chí hoàn thành Phase 5

- [ ] Mọi key và placeholder trong `roles.json` & `validation.json` khớp 100% giữa `en` và `vi`; không còn bất kỳ chuỗi hiển thị cứng nào trong code.
- [ ] Toàn bộ 7 kịch bản End-to-End (FE ↔ BE) vượt qua kiểm thử thực tế không phát sinh lỗi console hay lỗi mạng ngoài dự kiến.
- [ ] `yarn lint` và `yarn build` pass sạch với `0 warnings, 0 errors`.
- [ ] Cập nhật trạng thái `[x]` đầy đủ trong `docs/roles/overview.md` và `phase-1.md` → `phase-5.md` sau khi hoàn tất triển khai.
