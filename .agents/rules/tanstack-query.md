# TanStack Query v5 Best Practices & Rules (`react-project-base`)

Áp dụng cho toàn bộ mã nguồn sử dụng `@tanstack/react-query` và `axios` trong dự án.

---

## 1. Phân định ranh giới State: TanStack Query chỉ quản lý Server State
- Mọi dữ liệu lấy từ API (danh sách, chi tiết, thống kê, danh mục...) **bắt buộc quản lý bằng TanStack Query**.
- **Không sao chép dữ liệu API sang Redux slice hay `useState`** (chỉ ngoại lệ khi nạp giá trị ban đầu vào form để người dùng chỉnh sửa cục bộ).
- Trạng thái bộ lọc, tìm kiếm, phân trang, sắp xếp trên URL quản lý tập trung bằng hook dùng chung **`useFilter`** (`src/hooks/common/use-filter.ts`, bọc `nuqs` kèm `FILTER_QUERY_KEY` tại `src/constants/filter.constant.ts`) rồi truyền trực tiếp vào `queryKey` của TanStack Query.

---

## 2. Bắt buộc dùng Query Key Factories (`*.keys.ts`) kết hợp Constants
- **Cấm viết mảng string thủ công rải rác** như `useQuery({ queryKey: ['users', id], ... })`.
- **Cấm viết chuỗi cứng (`'users'`, `'list'`, `'detail'`) trực tiếp** trong Query Key Factory — tách tên resource và scope ra hằng số dùng chung trong `src/constants/query-key.constant.ts` để tránh Magic Strings và đảm bảo `invalidateQueries` chính xác tuyệt đối.
- Mỗi resource định nghĩa một **Query Key Factory** phân cấp với `as const` lấy từ các constant đã khai báo.

**❌ Không được:**
```ts
// Rải rác trong component hoặc viết chuỗi cứng trong factory
useQuery({ queryKey: ['users', filters], queryFn: () => fetchUsers(filters) })

export const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => ['users', 'detail', id] as const,
}
```

**✅ Đúng:**
```ts
// src/constants/query-key.constant.ts
export const QUERY_KEY_RESOURCE = {
  USERS: 'users',
} as const

export const QUERY_KEY_SCOPE = {
  LIST: 'list',
  DETAIL: 'detail',
} as const

// src/services/user/user.keys.ts
import { QUERY_KEY_RESOURCE, QUERY_KEY_SCOPE } from '../../constants/query-key.constant'
import type { UserListParams } from '../../types/user.type'

export const userKeys = {
  all: [QUERY_KEY_RESOURCE.USERS] as const,
  lists: () => [...userKeys.all, QUERY_KEY_SCOPE.LIST] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, QUERY_KEY_SCOPE.DETAIL] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
}
```

---

## 3. Dùng `queryOptions` để gom cấu hình & đảm bảo Type Safety (v5)
- Luôn định nghĩa query bằng `queryOptions(...)` để dùng chung cho `useQuery`, `useSuspenseQuery`, `queryClient.prefetchQuery` và `queryClient.ensureQueryData` mà không lặp lại `queryKey` hay `queryFn`.
- **Luôn truyền `signal` từ `queryFn` vào `axios`** để tự hủy request cũ khi đổi filter hoặc unmount component.

**✅ Đúng:**
```ts
// src/services/user/user.queries.ts
import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { UserListParams } from '../../types/user.type'
import { userKeys } from './user.keys'
import { getUserById, getUsers } from './user.service'

const USER_LIST_STALE_TIME_MS = 60 * 1000

export function userListQueryOptions(params: UserListParams) {
  return queryOptions({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => getUsers(params, signal),
    staleTime: USER_LIST_STALE_TIME_MS,
    placeholderData: keepPreviousData,
  })
}

export function userDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: userKeys.detail(id),
    queryFn: ({ signal }) => getUserById(id, signal),
    enabled: Boolean(id),
  })
}
```

---

## 4. Tách tầng API (`axios`) & Error Handling không nuốt lỗi
- **Không gọi `axios.get/post/...` trực tiếp trong component.** Tách toàn bộ hàm gọi API vào `src/services/` và khai báo kiểu trả về tường minh (`Promise<T>`), tuyệt đối không dùng `any`.
- **`queryFn` bắt buộc phải `throw` lỗi khi thất bại** (Axios tự reject Promise với lỗi HTTP 4xx/5xx). Không dùng `try / catch` trong `queryFn` để nuốt lỗi và trả về `null` hay `[]`, vì sẽ làm hỏng cơ chế `isError`, `error` và `retry` của TanStack Query.

---

## 5. Mutations, Cache Invalidation & Optimistic Updates
- Đóng gói mỗi mutation thành custom hook (`useCreateUser`, `useUpdateUser`, `useDeleteUser`) trong `src/hooks/` hoặc `src/services/<feature>/`.
- **Tách rạch ròi 2 loại side-effect:**
  - **Logic cache** (`invalidateQueries`, `setQueryData`): đặt trong `useMutation({ onSuccess / onSettled })` để chạy luôn kể cả khi component đã unmount.
  - **Logic UI** (đóng modal, chuyển trang, hiện thông báo): truyền ở lần gọi `mutate(payload, { onSuccess })` tại component.
- **Trả về Promise khi invalidate** (`return queryClient.invalidateQueries(...)`) trong `onSuccess` / `onSettled` nếu cần giữ trạng thái `isPending` đến khi dữ liệu mới tải xong.
- Khi dùng **Optimistic Update** (`onMutate`), bắt buộc đủ 4 bước:
  1. `await queryClient.cancelQueries(...)`
  2. Snapshot cache cũ bằng `queryClient.getQueryData(...)`
  3. Cập nhật lạc quan bằng `queryClient.setQueryData(...)`
  4. Rollback trong `onError` bằng snapshot và `invalidateQueries` trong `onSettled`.

**✅ Đúng:**
```ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userKeys } from './user.keys'
import { updateUser } from './user.service'

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUser,
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) }),
        queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
      ])
    },
  })
}
```

---

## 6. Tránh các anti-pattern phổ biến ở TanStack Query v5
- **Không dùng `useEffect` để gọi `refetch()` khi filter/params đổi:** Chỉ cần đưa toàn bộ tham số phụ thuộc vào `queryKey`, TanStack Query sẽ tự động fetch lại.
- **Phân biệt `isPending` và `isFetching`:**
  - Dùng `isPending` cho skeleton/spinner lần đầu chưa có dữ liệu.
  - Dùng `isFetching` cho indicator cập nhật ngầm (background refresh).
- **Dùng `placeholderData: keepPreviousData`** cho bảng phân trang (`ProTable` / Table) để chuyển trang mượt, không nháy trắng bảng.
- **Dùng `select` để biến đổi dữ liệu phục vụ riêng 1 component** (ví dụ map sang options cho `<Select>`) thay vì sửa trực tiếp dữ liệu trong cache gốc.
- **Không gọi `useQuery` có điều kiện bằng `if`:** Dùng `enabled: Boolean(...)` để tuân thủ Rules of Hooks.
- **Cấu hình `QueryClient` tập trung** duy nhất tại `src/providers/react-query.tsx` với `staleTime` hợp lý (không khởi tạo `new QueryClient()` trực tiếp trong thân component render).
