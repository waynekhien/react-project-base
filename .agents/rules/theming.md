# Theming & Semantic Design Tokens Rules (`react-project-base`)

Áp dụng cho toàn bộ mã nguồn CSS, Tailwind CSS v4, component UI và cấu hình theme Ant Design trong dự án. Đối chiếu tổng thể phong cách, typography, elevation và component patterns tại [DESIGN.md](../../DESIGN.md).

---

## 1. Bắt buộc dùng Semantic Tokens — Cấm viết `dark:*` màu sắc trong JSX
- **Cấm viết cặp class màu Sáng/Tối thủ công bằng `dark:`** trong component (ví dụ `bg-white dark:bg-slate-900`, `border-slate-200 dark:border-slate-700`, `text-slate-950 dark:text-slate-100`).
- **Cấm dùng màu palette thô** (`slate-*`, `gray-*`, `zinc-*`, `neutral-*`, `bg-white`, `text-white`, `bg-black`...) cho nền, bề mặt, chữ và viền trong JSX.
  - Ngoại lệ duy nhất: phần tử hiển thị chính giá trị màu mẫu thực tế (như ô chọn màu preset trong `PrimaryColorSelector` dùng `style={{ backgroundColor: preset.value }}`).
- Toàn bộ màu giao diện phải sử dụng **semantic tokens** khai báo tập trung tại `src/styles/tokens.css`, tự động đổi theo chế độ Sáng/Tối thông qua CSS variables.

**❌ Không được:**
```tsx
<div className="rounded-lg border border-slate-200 bg-white text-slate-950 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600">
  Nội dung
</div>
```

**✅ Đúng:**
```tsx
<div className="rounded-lg border border-default bg-surface text-heading hover:border-strong">
  Nội dung
</div>
```

---

## 2. Danh mục Semantic Tokens hiện có (`src/styles/tokens.css`)

Trước khi viết class màu hoặc tạo token mới, **luôn đối chiếu bảng token có sẵn**:

| Nhóm | CSS Variable | Tailwind Class | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **Brand** | `--primary` | `bg-primary`, `text-primary`, `border-primary` | Màu chủ đạo động (đồng bộ từ Redux/AntdProvider) |
| **Brand** | `--primary-foreground` | `text-primary-foreground` | Chữ/icon đặt trên nền `bg-primary` hoặc swatch đậm |
| **Surface** | `--canvas` | `bg-canvas` | Nền trang / layout tổng thể (`body`, `NotFoundPage`...) |
| **Surface** | `--surface` | `bg-surface` | Nền card, panel, sidebar, modal, drawer |
| **Surface** | `--surface-subtle` | `bg-surface-subtle` | Nền nhẹ cho trạng thái đang chọn (hỗ trợ opacity như `bg-surface-subtle/70`) |
| **Surface** | `--surface-muted` | `bg-surface-muted` | Nền vùng chìm, khung preview, khối phụ |
| **Surface** | `--surface-hover` | `hover:bg-surface-hover` | Nền khi hover nút icon, menu item, dòng danh sách |
| **Surface** | `--surface-active` | `bg-surface-active` | Nền trạng thái nhấn/kích hoạt |
| **Surface** | `--surface-gradient` | `bg-surface-gradient` | Nền gradient nhẹ pha màu `--primary` cho các card nổi bật (tự thích ứng Light/Dark và màu chủ đạo) |
| **Surface** | `--header` | `bg-header` | Nền header bán trong suốt |
| **Text** | `--heading` | `text-heading` | Tiêu đề, tên thương hiệu, trạng thái chữ nhấn mạnh/hover |
| **Text** | `--foreground` | `text-foreground` | Chữ nội dung chính mặc định |
| **Text** | `--foreground-secondary` | `text-foreground-secondary` | Chữ phụ cấp 2 |
| **Text** | `--foreground-muted` | `text-foreground-muted` | Chữ mô tả, chú thích |
| **Text** | `--foreground-subtle` | `text-foreground-subtle` | Chữ mờ, placeholder, metadata |
| **Text** | `--nav-foreground` | `text-nav-foreground` | Chữ/icon thanh điều hướng, nút điều khiển sidebar |
| **Border** | `--border-default` | `border-default`, `divide-default` | Viền tiêu chuẩn cho card, khung, nút lựa chọn |
| **Border** | `--border-subtle` | `border-subtle`, `divide-subtle` | Viền mảnh, đường phân cách nhẹ bên trong container |
| **Border** | `--border-strong` | `border-strong`, `hover:border-strong` | Viền nhấn mạnh khi hover/focus |
| **Preview** | `--skeleton` | `bg-skeleton` | Thanh giữ chỗ (skeleton/placeholder) trên nền `bg-surface` |
| **Preview** | `--chrome` | `bg-chrome` | Thanh chrome tối dùng trong thumbnail minh họa bố cục |
| **Preview** | `--chrome-muted` | `bg-chrome-muted` | Thanh chỉ báo chính bên trong `bg-chrome` |
| **Preview** | `--chrome-subtle` | `bg-chrome-subtle` | Thanh chỉ báo phụ bên trong `bg-chrome` |
| **Scrollbar** | `--scrollbar-size`, `--scrollbar-radius`, `--scrollbar-track`, `--scrollbar-thumb`, `--scrollbar-thumb-hover`, `--scrollbar-thumb-active` | Mặc định global mỏng gọn (`src/styles/scrollbar.css`); dùng `SCROLLBAR_CLASS.HIDDEN` (`.scrollbar-hidden`) hoặc `SCROLLBAR_CLASS.HOVER` (`.scrollbar-hover`) | Thanh cuộn mỏng toàn cục đồng bộ Sáng/Tối |

---

## 3. Màu chủ đạo động (`--primary`)
- `AntdProvider` (`src/providers/antd.tsx`) tự động đồng bộ `layoutSettings.colorPrimary` lên `document.documentElement` qua hằng số `THEME_CSS_VARIABLES.PRIMARY` (`--primary`).
- **Không** subscribe `state.layoutSettings.colorPrimary` trong component và **không** dùng inline `style={{ color / backgroundColor / borderColor: colorPrimary }}` chỉ để tô màu chủ đạo — hãy dùng trực tiếp `bg-primary`, `text-primary`, `border-primary` (và opacity modifier như `bg-primary/10`).
- Biến `--primary` chỉ khai báo mặc định ở `:root` (không khai báo lại trong `.light` hay `.dark`) để các vùng scoped preview vẫn kế thừa đúng màu chủ đạo runtime.

**❌ Không được:**
```tsx
const colorPrimary = useAppSelector((state) => state.layoutSettings.colorPrimary)
<div style={{ borderColor: colorPrimary }}>...</div>
```

**✅ Đúng:**
```tsx
<div className="border-primary">...</div>
```

---

## 4. Quy tắc thêm mới Token & Đồng bộ với Ant Design
- **Luôn dùng `@theme inline` trong `src/styles/tokens.css`:** Không dùng `@theme` thường cho biến CSS động, để utility Tailwind resolve trực tiếp `var(--...)` tại phần tử sử dụng (hỗ trợ cả dark mode, scoped `.light`/`.dark` và opacity modifier).
- **Không trùng tên giữa biến gốc và biến Tailwind theme** để tránh tham chiếu vòng (ví dụ biến gốc `--border-default` ánh xạ sang `--border-color-default: var(--border-default)`).
- Khi cần bổ sung token mới chưa có trong bảng trên:
  1. Đặt tên theo **ngữ nghĩa/vai trò UI** (ví dụ `--surface-elevated`, `--status-danger`), **không** đặt theo tên màu (`--slate-200`, `--blue-500`).
  2. Khai báo đầy đủ cả 2 chế độ `:root, .light` và `.dark` trong `@layer base` của `src/styles/tokens.css`.
  3. Đăng ký alias tương ứng trong `@theme inline` và cập nhật bảng ở mục 2 của file rule này.
- **Giữ đồng bộ với Ant Design / ProLayout:** Ant Design `ConfigProvider` và `ProLayout` cần chuỗi màu thực (`hex` / `rgba`) để thuật toán tự suy diễn màu hover/active, nên không truyền `var(...)` vào `createAntdTheme` hay `createLayoutToken`. Khi thay đổi màu cốt lõi (canvas, surface, header, text, border split) trong `src/styles/tokens.css`, **bắt buộc** cập nhật đồng bộ `LIGHT_THEME_COLORS` và `DARK_THEME_COLORS` trong `src/constants/theme.constant.ts`.

---

## 5. Vùng hiển thị cố định Light / Dark (Scoped Theme)
- Khi một khối UI cần hiển thị cố định theo theme Sáng hoặc Tối bất kể theme hiện tại của ứng dụng (ví dụ thumbnail chọn giao diện), chỉ gắn class `light` hoặc `dark` lên container bao ngoài và giữ nguyên semantic class bên trong — **không** viết ternary rẽ nhánh class màu cho từng phần tử con.

**✅ Đúng:**
```tsx
<div className={cn('rounded-md border border-default bg-surface-muted', isDarkPreview ? 'dark' : 'light')}>
  <div className="border-b border-subtle bg-surface" />
</div>
```
