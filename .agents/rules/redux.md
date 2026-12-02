# Redux Toolkit & React-Redux Best Practices & Rules (`react-project-base`)

Áp dụng cho toàn bộ mã nguồn sử dụng `@reduxjs/toolkit` và `react-redux` trong dự án.

---

## 1. Phân định 4 tầng State (Chỉ dùng Redux cho Global Client/UI State)

Trước khi thêm state mới vào Redux, **bắt buộc kiểm tra đúng tầng quản lý**:

| Loại State | Công cụ bắt buộc | Ví dụ |
| :--- | :--- | :--- |
| **Server / API State** | **TanStack Query** | Danh sách user, đơn hàng, chi tiết bài viết, thống kê |
| **URL / Filter / Pagination State** | **`nuqs`** | `page`, `pageSize`, `keyword`, `status`, `sortBy` |
| **Local UI State** | **`useState`** | Modal/Drawer mở cục bộ trong 1 trang, giá trị đang nhập |
| **Global Client / UI State** | **Redux Toolkit** | Trạng thái sidebar toàn cục, phiên đăng nhập/quyền client, theme, wizard nhiều bước cross-route |

- **Cấm lưu hoặc nhân bản dữ liệu từ API vào Redux slice** (dự án dùng TanStack Query quản lý toàn bộ server cache, **không dùng RTK Query**).

---

## 2. Bắt buộc dùng Redux Toolkit — Cấm viết Redux kiểu cũ
- Luôn dùng `configureStore` (tại `src/store/index.ts`) và `createSlice` (tại `src/store/slices/*.slice.ts`).
- Tận dụng Immer bên trong `createSlice` để cập nhật state rõ ràng (`state.sidebarCollapsed = !state.sidebarCollapsed`); **tuyệt đối không mutate state bên ngoài reducer**.
- Không tự định nghĩa hằng action type string hay viết `switch / case` reducer thủ công.
- **Mọi state và action payload phải serializable:** Không lưu `Date` object, `Map`, `Set`, `Function`, `Promise`, class instance hay React element vào Redux store (chuyển sang ISO string, timestamp số hoặc plain object/array).

---

## 3. TypeScript chuẩn & Bắt buộc dùng Typed Hooks
- **Cấm import và dùng trực tiếp `useDispatch` / `useSelector` từ `'react-redux'`** trong component hoặc custom hook nghiệp vụ.
- **Bắt buộc dùng `useAppDispatch` và `useAppSelector`** từ `src/store/hooks.ts` (được định nghĩa bằng `.withTypes<AppDispatch>()` và `.withTypes<RootState>()`).
- Mọi slice phải định nghĩa rõ `interface <Name>State`, `initialState` có kiểu tường minh và dùng `PayloadAction<T>` cho reducer có payload; **tuyệt đối không dùng `any`**.

**❌ Không được:**
```tsx
import { useDispatch, useSelector } from 'react-redux'
import type { RootState } from '../store'

const collapsed = useSelector((state: RootState) => state.ui.sidebarCollapsed)
const dispatch = useDispatch()
```

**✅ Đúng:**
```tsx
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { toggleSidebar } from '../store/slices/ui.slice'

const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed)
const dispatch = useAppDispatch()
```

---

## 4. Selectors & Tránh re-render không cần thiết
- **Select đúng trường dữ liệu nhỏ nhất cần dùng.** Tránh trả về object/array mới trong `useAppSelector` vì mỗi lần chạy sẽ tạo reference mới gây re-render liên tục.
- Khi cần tính toán derived data (filter, map, tính tổng...) từ Redux state, **bắt buộc dùng memoized selector với `createSelector`** từ `@reduxjs/toolkit`.

**❌ Không được (tạo object mới mỗi lần render):**
```ts
const { sidebarCollapsed, activeTab } = useAppSelector((state) => ({
  sidebarCollapsed: state.ui.sidebarCollapsed,
  activeTab: state.ui.activeTab,
}))
```

**✅ Đúng (tách selector nguyên tử hoặc dùng `createSelector`):**
```ts
const sidebarCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed)
const activeTab = useAppSelector((state) => state.ui.activeTab)
```

---

## 5. Thiết kế Actions, Reducers & Tổ chức code
- **Đặt tên Action như Sự kiện (Events), không phải Setter vụn vặt:** Một thao tác của người dùng chỉ nên dispatch 1 action mô tả sự kiện nghiệp vụ (ví dụ `sessionCleared`, `sidebarToggled`) thay vì dispatch nhiều setter lẻ tẻ liên tiếp.
- **Reducer phải thuần khiết (Pure):** Không gọi API, không đọc `localStorage`, không gọi `Math.random()` hay `Date.now()` trực tiếp trong reducer.
- **Giữ state phẳng (Flat):** Tránh lồng object sâu nhiều cấp khó cập nhật và dễ gây re-render thừa.
- **Tổ chức file chuẩn `kebab-case`:**
  - `src/store/index.ts`: cấu hình `store`, export `RootState` và `AppDispatch`.
  - `src/store/hooks.ts`: export `useAppDispatch`, `useAppSelector`.
  - `src/store/slices/<tên>.slice.ts`: từng slice độc lập (mỗi slice export actions và `export default reducer`).
  - `src/providers/redux.tsx`: `ReduxProvider` bọc `<Provider store={store}>`.
- Khi nhiều component dùng chung cùng một cụm selector + dispatch, tách thành custom hook trong `src/hooks/` (theo nguyên tắc Reusability).
