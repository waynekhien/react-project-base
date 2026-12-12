# Project Coding Rules (`react-project-base`)

Mọi đoạn code tạo mới hoặc chỉnh sửa trong dự án này **bắt buộc** tuân thủ nghiêm ngặt các nguyên tắc sau:

---

## 1. Code minh bạch, rõ ràng, không Magic Numbers / Strings
- **Đặt tên tường minh:** Tên biến, hàm, hook, component, props phải diễn tả đúng bản chất nghiệp vụ; tránh viết tắt tối nghĩa (`usr`, `dt`, `tmp`, `res1`).
- **Đơn nhiệm & ưu tiên `early return`:** Giữ hàm/component ngắn gọn, dễ đọc; tránh lồng nhiều tầng `if / else`.
- **Không dùng Magic Numbers / Magic Strings:** Tách hằng số, cấu hình, enum/union ra `src/constants/` với tên rõ nghĩa.
- **Sạch & an toàn JS/TS:** Luôn dùng `===` / `!==`, ưu tiên `const`, không dùng `var`, không bỏ quên `console.log` debug khi hoàn tất.
- **Linter enforce:** `eqeqeq`, `prefer-const`, `no-var`, `no-unused-vars`, `no-console` (cho phép `warn`/`error`).

---

## 2. Tuyệt đối KHÔNG sử dụng `any` trong TypeScript
- **Nghiêm cấm `any`** dưới mọi hình thức (`: any`, `as any`, `Record<string, any>`, `Promise<any>`).
- Khi chưa biết trước kiểu dữ liệu (dữ liệu từ API, `JSON.parse`, biến `error` trong `catch`), **bắt buộc dùng `unknown`** kết hợp thu hẹp kiểu (type guard, `instanceof`, hoặc schema validation).
- Ưu tiên Generic (`<T>`), Union types, `Record<string, unknown>`, hoặc interface/type cụ thể.
- **Khai báo Props rõ ràng & hạn chế `!` / `as`:** Mỗi component có `interface <ComponentName>Props` rõ ràng; tránh non-null assertion (`user!.name`) hoặc ép kiểu `as` bừa bãi — hãy kiểm tra runtime trước.
- Dùng `import type { ... }` khi chỉ import kiểu dữ liệu.
- **Linter enforce:** `typescript/no-explicit-any: "error"`, `typescript/consistent-type-imports: "error"`.

**❌ Không được:**
```ts
function parsePayload(data: any): any {
  return data.user
}
```

**✅ Đúng:**
```ts
import type { User } from '../types/user'

interface Payload {
  user: User
}

function parsePayload(data: Payload): User {
  return data.user
}
```

---

## 3. Error Handling: Không nuốt lỗi — Dùng `try / catch` bắt buộc phải `throw`
- **No Silent Catch Blocks:** Tuyệt đối không để khối `catch` rỗng, chỉ comment `// ignore`, chỉ `console.log` / `console.warn` rồi bỏ qua, hoặc trả giá trị giả để che giấu lỗi.
- **Bắt buộc `throw`:** Khi sử dụng `try / catch`, khối `catch (error: unknown)` **luôn phải `throw`** lại lỗi gốc (sau khi ghi log ngữ cảnh / dọn tài nguyên) hoặc `throw` một `Error` mới có message mô tả rõ ràng hơn (kèm `{ cause: error }` để giữ nguyên stack trace gốc).
- Nếu không cần ghi log ngữ cảnh, dọn tài nguyên, hay bọc lại message lỗi rõ hơn thì **không bọc `try / catch` thừa** — để lỗi nổi lên cho caller hoặc Error Boundary xử lý.
- **Linter enforce:** `no-empty: "error"`, `no-useless-catch: "error"`.

**❌ Không được (nuốt lỗi):**
```ts
try {
  doSomething()
} catch {
  // ignore
}

try {
  localStorage.setItem(key, value)
} catch (error: unknown) {
  console.warn('[auth] Failed to persist to localStorage:', error)
}
```

**✅ Đúng (log ngữ cảnh nếu cần rồi luôn `throw`, giữ nguyên `cause`):**
```ts
try {
  await riskyOperation()
} catch (error: unknown) {
  console.error('[auth] riskyOperation failed:', error)
  throw new Error('riskyOperation failed', { cause: error })
}
```

---

## 4. One Component Per File (`rfce` — `react/no-multi-comp`)
- Trong **1 file `.tsx` chỉ định nghĩa và export duy nhất 1 function component** theo phong cách `rfce` (một function component + `export default`).
- Không viết nhiều component trong cùng một file `.tsx` (kể cả helper component nội bộ). Khi cần tách UI thành component con, tạo file `.tsx` riêng.
- **Linter enforce:** `react/no-multi-comp: ["error", { "ignoreStateless": false }]`, `react/only-export-components: ["error", { "allowConstantExport": true }]`.

**❌ Không được:**
```tsx
// src/components/user-card.tsx
function UserAvatar() {
  return <img src="/avatar.png" alt="User avatar" />
}

function UserCard() {
  return <UserAvatar />
}

export default UserCard
```

**✅ Đúng:**
```tsx
// src/components/user-avatar.tsx
function UserAvatar() {
  return <img src="/avatar.png" alt="User avatar" />
}

export default UserAvatar

// src/components/user-card.tsx
import UserAvatar from './user-avatar'

function UserCard() {
  return <UserAvatar />
}

export default UserCard
```

---

## 5. Reusability: Đặt code tái sử dụng ra vùng dùng chung (`common` / `lib`)
- **Không duplicate** hooks, utilities, constants, hay helper functions giữa các file/module.
- Khi một đoạn code, hằng số, hook hoặc helper có thể dùng ở **2 nơi trở lên**, phải tách ra thư mục dùng chung tương ứng (`src/lib/`, `src/hooks/`, `src/constants/`, `src/utils/` hoặc `src/common/`).

**❌ Không được — duplicate giữa 2 component:**
```ts
// src/components/desktop-header-auth.tsx
const AVATAR_FALLBACK = 'https://github.com/shadcn.png'
function getInitials(name: string) { /* ... */ }

// src/components/mobile-header-auth.tsx
const AVATAR_FALLBACK = 'https://github.com/shadcn.png'
function getInitials(name: string) { /* ... */ }
```

**✅ Đúng — tách ra file dùng chung:**
```ts
// src/lib/avatar.ts
export const AVATAR_FALLBACK = 'https://github.com/shadcn.png'
export function getAvatarInitials(name: string): string { /* ... */ }

// desktop-header-auth.tsx & mobile-header-auth.tsx
import { AVATAR_FALLBACK, getAvatarInitials } from '../lib/avatar'
```

---

## 6. Map Callbacks: Prefer Implicit Return
- Khi dùng `.map()` trong JSX, **ưu tiên implicit return** (arrow function trả thẳng JSX), tránh mở block `{ ... return ... }` không cần thiết.
- **Không dùng `index` làm `key`** khi render danh sách; dùng ID định danh ổn định của item.
- **Linter enforce:** `arrow-body-style: ["error", "as-needed"]`, `react/jsx-key: "error"`, `react/no-array-index-key: "error"`.

**❌ Không được — block body + explicit return không cần thiết:**
```tsx
{items.map((item) => {
  const x = item.foo
  return <div key={item.id}>{x}</div>
})}
```

**✅ Đúng — implicit return, inline thẳng vào JSX:**
```tsx
{items.map((item) => (
  <div key={item.id}>{item.foo}</div>
))}
```

---

## 7. Component Logic & React Best Practices
- **Tự tính toán logic bên trong, không để caller làm thay:** Component phải tự chịu trách nhiệm cho logic nội bộ suy ra được từ props của nó. Không bắt component cha tính toán sẵn giá trị trung gian rồi truyền xuống khi component con có thể tự suy ra từ props đã có.

**❌ Không được — caller tính `basePath` rồi truyền vào:**
```tsx
const basePath = isChildren ? postPath : postPath.slice(0, -1)
<RelatedCategories basePath={basePath} categories={categories} />
```

**✅ Đúng — component con tự tính `basePath` từ props đầu vào:**
```tsx
<RelatedCategories
  currentCategory={category}
  postPath={postPath}
  categories={categories}
/>
```

- **Không lạm dụng `useEffect` cho derived state:** Giá trị nào tính trực tiếp được từ `props` hoặc `state` thì tính thẳng trong thân render; không tạo state phụ rồi gọi `setState` bên trong `useEffect` gây render thừa.
- **JSX sạch & đúng Accessibility:**
  - Mọi `<button>` phải khai báo rõ `type="button" | "submit" | "reset"`.
  - Thẻ không có children dùng self-closing (`<Icon />`), không bọc `<>...</>` thừa, không bọc `{...}` cho prop chuỗi tĩnh (`title="Home"`).
  - Đảm bảo `alt` đầy đủ cho `<img>` và thuộc tính truy cập cơ bản (`jsx-a11y`).
- **Linter enforce:** `react/rules-of-hooks`, `react/exhaustive-deps`, `react/set-state-in-effect`, `react/button-has-type`, `react/self-closing-comp`, `react/jsx-no-useless-fragment`, `react/jsx-curly-brace-presence`, plugin `jsx-a11y`.

---

## 8. Cấu trúc thư mục & Quy ước đặt tên file (`kebab-case`)
- **Mọi file mã nguồn đặt tên theo dạng `kebab-case`** (ví dụ: `user-card.tsx`, `related-categories.tsx`, `use-auth.ts`, `format-date.ts`, `auth.constant.ts`).
- Tên React component bên trong file vẫn đặt theo `PascalCase` (ví dụ `function UserCard()` trong `user-card.tsx`), custom hook đặt theo `camelCase` bắt đầu bằng `use` (ví dụ `useAuth` trong `use-auth.ts`).
- **File đặt đúng thư mục đúng chức năng** (tạo mới khi dự án cần, không để lẫn lộn):
  - `src/styles/`: CSS toàn cục và cấu hình semantic design tokens (`tokens.css`).
  - `src/providers/`: toàn bộ các Provider bọc ứng dụng (ví dụ `antd.tsx`, `i18n.tsx`, `react-query.tsx`, `redux.tsx`, `router.tsx`). **Không viết cấu hình Provider trực tiếp trong `src/main.tsx` hay `src/app.tsx`** — mỗi Provider tách thành 1 file riêng theo `kebab-case` (`rfce`, `export default`) trong `src/providers/` rồi bọc ở entry point.
  - `src/locales/`: bộ từ điển đa ngôn ngữ JSON (`en/*.json`, `vi/*.json`) đồng bộ 1-1 theo từng namespace.
  - `src/store/`: cấu hình Redux Toolkit (`index.ts`, `hooks.ts`, `slices/*.slice.ts`).
  - `src/layouts/`: các khung bố cục dùng chung (ví dụ `cms-layout.tsx`, `auth-layout.tsx`).
  - `src/pages/`: các trang (route-level views), **tổ chức theo thư mục từng phân hệ/route và đặt tên file khớp đường dẫn (không thêm hậu tố `-page`)**. Trang chính và các trang con liên quan đặt chung trong cùng thư mục của phân hệ đó:
    - Route `/` -> `src/pages/home/home.tsx`
    - Route `/settings` -> `src/pages/settings/settings.tsx`
    - Route `/users` & `/users/:id` -> `src/pages/users/users.tsx` và `src/pages/users/user-detail.tsx`
    - Route `*` (404) -> `src/pages/not-found/not-found.tsx`
  - `src/components/`: UI component tái sử dụng (mỗi component 1 file `.tsx`).
  - `src/hooks/`: custom React hooks dùng chung (`use-*.ts`).
  - `src/lib/` hoặc `src/utils/`: helper/utility thuần, client cấu hình (API client, formatter...).
  - `src/constants/`: hằng số dùng chung (`*.constant.ts`).
  - `src/schemas/`: schema validation dùng chung bằng Zod (`*.schema.ts`).
  - `src/types/`: interface/type dùng chung (`*.type.ts`).
  - `src/services/`: tầng gọi API / tích hợp bên ngoài (`*.service.ts`).
- **Linter enforce:** `unicorn/filename-case: ["error", { "case": "kebabCase" }]`.

**❌ Không được — viết thẳng cấu hình Provider vào `src/main.tsx`:**
```tsx
// src/main.tsx
<StyleProvider layer>
  <ConfigProvider theme={{ token: { fontFamily: '...' } }} locale={viVN}>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </ConfigProvider>
</StyleProvider>
```

**✅ Đúng — tách từng Provider ra `src/providers/`:**
```tsx
// src/providers/antd.tsx
function AntdProvider({ children }: PropsWithChildren) {
  return (
    <StyleProvider layer>
      <ConfigProvider theme={antdTheme} locale={viVN}>
        <AntdApp>{children}</AntdApp>
      </ConfigProvider>
    </StyleProvider>
  )
}

export default AntdProvider

// src/main.tsx
<AntdProvider>
  <App />
</AntdProvider>
```

---

## 9. Không cần viết test
- **Không tạo mới file test** (`*.test.ts`, `*.test.tsx`, `*.spec.ts`, `*.spec.tsx`) khi thêm hoặc chỉnh sửa tính năng, trừ khi người dùng yêu cầu rõ ràng.
- Các file test đã có sẵn (nếu có) được giữ nguyên, không cần cập nhật thêm nếu người dùng không yêu cầu.

---

## 10. Bộ rule chuyên biệt trong `.agents/rules/` (BẮT BUỘC đọc trước khi code)
Để giữ file rule chính gọn gàng, quy tắc chuyên sâu theo từng mảng được tách vào thư mục `.agents/rules/`. Khi làm việc với các mảng dưới đây, **bắt buộc đọc và tuân thủ đầy đủ file rule tương ứng**:

- **Design System Specification (Modern Enterprise SaaS):** [DESIGN.md](./DESIGN.md) — *Tài liệu đặc tả tổng thể về màu sắc, typography, brand logo, iconography, layout, elevation, radius và component patterns của dự án.*
- **Theming & Semantic Tokens (Tailwind v4 + Ant Design):** [.agents/rules/theming.md](./.agents/rules/theming.md) — *Bắt buộc dùng semantic tokens (`bg-surface`, `text-foreground`, `border-default`, `bg-primary`...), cấm viết `dark:bg-*` / `dark:border-*` hay màu palette thô trong JSX.*
- **TanStack Query + Axios (Server State):** [.agents/rules/tanstack-query.md](./.agents/rules/tanstack-query.md)
- **Redux Toolkit + React-Redux (Global Client/UI State):** [.agents/rules/redux.md](./.agents/rules/redux.md)
- **React Hook Form + Zod v4 + Ant Design (Form & Validation):** [.agents/rules/react-hook-form-zod.md](./.agents/rules/react-hook-form-zod.md)
- **Date & Time Handling (Constants & Centralized Dayjs):** [.agents/rules/date-time.md](./.agents/rules/date-time.md) — *Bắt buộc cấu hình mọi định dạng thời gian tại `src/constants/date.constant.ts` và chỉ dùng helper từ `src/lib/date.ts`, cấm import/khởi tạo `dayjs` trực tiếp ở các file khác.*
- **Internationalization (i18n — `i18next` + `react-i18next`):** [.agents/rules/i18n.md](./.agents/rules/i18n.md) — *Bắt buộc đưa toàn bộ chuỗi hiển thị vào `src/locales/{en,vi}/`, dùng alias tường minh `const { t: translate } = useTranslation(...)` (cấm viết tắt `t`), dùng Zod schema factory và đồng bộ `Accept-Language`.*

