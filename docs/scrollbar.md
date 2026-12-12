# Hướng dẫn sử dụng Custom Scrollbar

Dự án đã cấu hình sẵn thanh cuộn tùy biến toàn cục (mỏng, bo tròn, ẩn nút mũi tên, tự đổi màu theo Light/Dark theme) thay cho thanh cuộn mặc định của trình duyệt.

## 1. Kiến trúc & File liên quan

- `src/styles/tokens.css`: Khai báo các biến CSS semantic cho thanh cuộn theo chế độ Sáng (`:root, .light`) và Tối (`.dark`).
- `src/styles/scrollbar.css`: Cấu hình thanh cuộn mặc định toàn cục, thanh cuộn hiện khi hover cho thanh menu sidebar (`.ant-pro-sider-scroll`), reset conflict với Ant Design Table trên Chromium 121+, và định nghĩa 2 utility class `.scrollbar-hidden`, `.scrollbar-hover`.
- `src/constants/theme.constant.ts`: Export hằng số `SCROLLBAR_CLASS` để dùng trong TSX mà không cần viết chuỗi cứng.

---

## 2. Chế độ mặc định (Mỏng, gọn)

Mọi vùng cuộn trong ứng dụng (viewport trang, `div` có `overflow-auto` / `overflow-y-auto` / `overflow-x-auto`, Ant Design `<Table>`, `<ProTable>`, `<Drawer>`, `<Modal>`...) **tự động** dùng thanh cuộn mỏng `6px`, bo tròn, không có mũi tên và đổi màu theo Light/Dark mà không cần thêm class nào.

```tsx
<div className="h-64 overflow-y-auto">
  {/* Tự động dùng thanh cuộn mỏng gọn */}
</div>

<Table
  rowKey="id"
  columns={columns}
  dataSource={data}
  scroll={{ x: 960, y: 320 }}
/>
```

---

## 3. Các chế độ tùy chọn (`SCROLLBAR_CLASS`)

Import hằng số `SCROLLBAR_CLASS` từ `src/constants/theme.constant.ts` (hoặc dùng trực tiếp tên class tương ứng):

| Hằng số | Class CSS | Hành vi |
| :--- | :--- | :--- |
| `SCROLLBAR_CLASS.HIDDEN` | `scrollbar-hidden` | Ẩn hoàn toàn thanh cuộn, vẫn cuộn bình thường bằng chuột/trackpad/cảm ứng |
| `SCROLLBAR_CLASS.HOVER` | `scrollbar-hover` | Ẩn thanh cuộn khi không tương tác, tự hiển thị khi di chuột vào vùng cuộn (không giật layout) |

> Cả 2 class đều hỗ trợ áp dụng **trực tiếp lên phần tử cuộn** lẫn **wrapper component** (như Ant Design `<Table>`, `<ProTable>`).

### Ví dụ với thẻ `div` thông thường

```tsx
import { SCROLLBAR_CLASS } from '../constants/theme.constant'
import { cn } from '../lib/cn'

// Ẩn thanh cuộn
<div className={cn('h-64 overflow-y-auto', SCROLLBAR_CLASS.HIDDEN)}>
  {content}
</div>

// Chỉ hiện thanh cuộn khi hover
<div className={cn('h-64 overflow-y-auto', SCROLLBAR_CLASS.HOVER)}>
  {content}
</div>
```

### Ví dụ với Ant Design `<Table>`

```tsx
import { Table } from 'antd'
import { SCROLLBAR_CLASS } from '../constants/theme.constant'

// Table ẩn thanh cuộn
<Table
  rowKey="id"
  className={SCROLLBAR_CLASS.HIDDEN}
  columns={columns}
  dataSource={data}
  scroll={{ x: 960, y: 320 }}
/>

// Table chỉ hiện thanh cuộn khi hover
<Table
  rowKey="id"
  className={SCROLLBAR_CLASS.HOVER}
  columns={columns}
  dataSource={data}
  scroll={{ x: 960, y: 320 }}
/>
```

---

## 4. Tùy chỉnh kích thước & màu sắc qua CSS Variables

Các biến global được định nghĩa trong `src/styles/tokens.css`:

| Biến CSS | Mặc định (Light) | Mặc định (Dark) | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `--scrollbar-size` | `6px` | `6px` | Độ dày thanh cuộn dọc & ngang |
| `--scrollbar-radius` | `9999px` | `9999px` | Độ bo góc của thanh kéo (thumb) |
| `--scrollbar-track` | `transparent` | `transparent` | Màu nền rãnh cuộn (track) |
| `--scrollbar-thumb` | `rgba(100, 116, 139, 0.35)` | `rgba(148, 163, 184, 0.28)` | Màu thanh kéo mặc định |
| `--scrollbar-thumb-hover` | `rgba(71, 85, 105, 0.6)` | `rgba(148, 163, 184, 0.52)` | Màu thanh kéo khi di chuột vào |
| `--scrollbar-thumb-active` | `rgba(51, 65, 85, 0.78)` | `rgba(203, 213, 225, 0.7)` | Màu thanh kéo khi đang giữ kéo |

Để thay đổi toàn cục, chỉnh trực tiếp trong `src/styles/tokens.css`. Để tùy chỉnh riêng cho một vùng cuộn cụ thể, có thể ghi đè biến CSS cục bộ trên chính container đó:

```css
.custom-scroll-area {
  --scrollbar-size: 8px;
}
```

---

## 5. Lưu ý kỹ thuật (Chromium 121+ & Ant Design)

- Trên Chrome/Edge 121+, nếu một phần tử (hoặc phần tử cha) đặt `scrollbar-width` hoặc `scrollbar-color` khác `auto`, trình duyệt sẽ tắt `::-webkit-scrollbar`. Vì vậy `src/styles/scrollbar.css` chỉ áp dụng `scrollbar-width` / `scrollbar-color` trong `@supports (-moz-orient: inline)` (chỉ Firefox).
- Nếu sau này tích hợp component từ thư viện ngoài có đặt sẵn `scrollbar-color` hoặc `scrollbar-width` (tương tự `.ant-table`), chỉ cần bổ sung selector của component đó vào khối `@layer components` trong `src/styles/scrollbar.css` để reset về `scrollbar-width: auto; scrollbar-color: auto;`.
- **Chống giật width khi mở Modal/Drawer hoặc chuyển trang:** `src/styles/scrollbar.css` đặt `html { scrollbar-gutter: stable; }` kết hợp `:root body { width: auto; }` (unlayered, specificity `(0,1,1)` cao hơn `html body` `(0,0,2)` do `@rc-component/portal` `useScrollLocker` inject động). Không đặt `overflow-y: auto` hoặc `overflow-y: scroll` trực tiếp lên `html` vì sẽ chặn cơ chế lan `overflow-y: hidden` từ `body` lên viewport và làm mất khóa cuộn nền khi mở Modal/Drawer.
