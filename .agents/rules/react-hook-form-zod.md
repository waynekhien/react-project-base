# React Hook Form + Zod v4 + Ant Design Rules (`react-project-base`)

Áp dụng cho toàn bộ form, schema validation và dữ liệu đầu vào người dùng sử dụng `react-hook-form`, `zod` (v4) và `@hookform/resolvers` trong dự án.

---

## 1. Phân định ranh giới State (Form vs Redux vs TanStack Query)
- **`react-hook-form` + `zod`** quản lý toàn bộ **Form State cục bộ & Client Validation** (giá trị đang nhập, `dirty`, `touched`, lỗi từng trường).
- **Cấm đẩy từng lần `onChange` của input vào Redux store** vì sẽ gây re-render thừa và làm mất lợi thế hiệu năng của `react-hook-form`.
- **Chỉ kết hợp với Redux ở đầu vào hoặc đầu ra:**
  - *Đầu vào:* đọc state từ `useAppSelector(...)` làm `defaultValues` / `values` cho form chỉnh sửa cấu hình hoặc hồ sơ.
  - *Đầu ra:* sau khi submit hợp lệ (và API mutation thành công qua TanStack Query), mới `dispatch(...)` cập nhật Global Client State (ví dụ lưu phiên đăng nhập, cấu hình người dùng, hoặc lưu bản nháp từng bước trong Wizard cross-route).
- **Không dùng song song `Form.useForm()` của Ant Design** với `react-hook-form` trên cùng một form. Ant Design `<Form>` chỉ dùng để bố cục (`layout`, `size`, `label`, `validateStatus`, `help`); toàn bộ trạng thái và submit do `react-hook-form` kiểm soát.

---

## 2. Thiết kế Zod v4 Schema & Single Source of Truth cho Type
- **Tách schema rõ ràng theo `kebab-case`:**
  - Schema dùng chung từ 2 nơi trở lên hoặc gắn với domain nghiệp vụ đặt tại `src/schemas/<tên>.schema.ts` (ví dụ `src/schemas/auth.schema.ts`).
  - Schema chỉ phục vụ duy nhất 1 trang có thể đặt cạnh feature (ví dụ `src/pages/auth/schemas/login.schema.ts`), không viết inline dài dòng bên trong JSX.
- **Suy diễn kiểu từ schema — không khai báo `interface` trùng lặp:** Dùng `z.infer<typeof loginSchema>` (hoặc `z.input<typeof ...>` / `z.output<typeof ...>` khi có `.transform()`).
- **Tuân thủ cú pháp Zod v4 (`zod@^4`):**
  - Dùng top-level format validators (`z.email()`, `z.url()`, `z.uuid()`) thay cho method đã deprecated (`z.string().email()`...).
  - Khi cần tách thông báo "bắt buộc nhập" và "sai định dạng" cho email/url, dùng `.trim().min(1, ...).pipe(z.email(...))` (giữ nguyên input/output đều là `string`).
- **Không dùng `.default(...)` bên trong form schema:** `.default()` làm `z.input` thành optional trong khi `z.output` là required, dễ gây lệch kiểu với `zodResolver`. Hãy khai báo giá trị khởi tạo trong `defaultValues` của `useForm`.
- **Không dùng Magic Numbers / Magic Strings:** Tách giới hạn độ dài, regex và thông báo lỗi ra `src/constants/*.constant.ts`.

**❌ Không được:**
```ts
// Trùng lặp interface thủ công, dùng API deprecated của Zod v3, hardcode magic number & message
interface LoginFormValues {
  email: string
  password: string
}

const loginSchema = z.object({
  email: z.string().email('Email sai').default(''),
  password: z.string().min(8, 'Ít nhất 8 ký tự'),
})
```

**✅ Đúng:**
```ts
// src/schemas/auth.schema.ts
import { z } from 'zod'
import { AUTH_FIELD_LIMITS, AUTH_VALIDATION_MESSAGES } from '../constants/auth.constant.ts'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, AUTH_VALIDATION_MESSAGES.EMAIL_REQUIRED)
    .max(AUTH_FIELD_LIMITS.EMAIL_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.EMAIL_MAX_LENGTH)
    .pipe(z.email(AUTH_VALIDATION_MESSAGES.EMAIL_INVALID)),
  password: z
    .string()
    .min(1, AUTH_VALIDATION_MESSAGES.PASSWORD_REQUIRED)
    .max(AUTH_FIELD_LIMITS.PASSWORD_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.PASSWORD_MAX_LENGTH),
  remember: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>
```

---

## 3. Khởi tạo `useForm` & `zodResolver` chuẩn TypeScript
- Luôn gắn `resolver: zodResolver(schema)` từ `@hookform/resolvers/zod`.
- **Bắt buộc khai báo đầy đủ `defaultValues`** cho mọi field trong schema để tránh chuyển trạng thái uncontrolled → controlled và giúp `reset()` hoạt động chính xác.
- Khi nạp dữ liệu bất đồng bộ (Edit form từ TanStack Query hoặc Redux), dùng option `values` của `useForm` (hoặc `reset(data)` đúng ngữ cảnh) — **không** gọi nhiều `setValue(...)` lẻ tẻ trong `useEffect`.
- Nếu schema có `.transform()` khiến input khác output, khai báo đủ generic `useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>(...)`; **tuyệt đối cấm `as any`**.

```ts
const DEFAULT_LOGIN_VALUES: LoginFormValues = {
  email: '',
  password: '',
  remember: true,
}

const { control, handleSubmit, formState } = useForm<LoginFormValues>({
  resolver: zodResolver(loginSchema),
  defaultValues: DEFAULT_LOGIN_VALUES,
})
```

---

## 4. Tích hợp chuẩn với Ant Design (`<Controller>` + `<Form component={false}>`)
- **Bắt buộc dùng `<Controller>`** (hoặc `useController`) cho mọi control của Ant Design (`Input`, `Input.Password`, `InputNumber`, `Select`, `Checkbox`, `Switch`, `DatePicker`, `Radio.Group`). **Cấm truyền `{...register(...)}` trực tiếp** lên component Ant Design.
- **Tránh xung đột submit với `<Form>` của Ant Design:** Bọc thẻ `<form noValidate onSubmit={handleSubmit(onSubmit)}>` bên ngoài và đặt `<Form component={false} layout="vertical">` bên trong để vừa giữ trọn vẹn styling của Ant Design vừa để `react-hook-form` toàn quyền xử lý submit.
- Truyền `validateStatus={fieldState.error ? 'error' : undefined}` và `help={fieldState.error?.message}` vào `<Form.Item>`.
- Với `<Checkbox>`, ánh xạ `checked={field.value}` và `onChange={(event) => field.onChange(event.target.checked)}` (không spread `value` lên `Checkbox`).
- Khi mẫu `<Controller>` + `<Form.Item>` lặp lại ở nhiều màn hình, tách thành component dùng chung trong `src/components/form/` (1 component/file, dùng Generic `<TFieldValues extends FieldValues>`).

**✅ Đúng:**
```tsx
<form noValidate onSubmit={handleSubmit(handleLoginSubmit)}>
  <Form component={false} layout="vertical" size="large">
    <Controller
      name="email"
      control={control}
      render={({ field, fieldState }) => (
        <Form.Item
          label="Email"
          validateStatus={fieldState.error ? 'error' : undefined}
          help={fieldState.error?.message}
        >
          <Input
            {...field}
            placeholder="name@example.com"
            autoComplete="email"
          />
        </Form.Item>
      )}
    />

    <Controller
      name="remember"
      control={control}
      render={({ field }) => (
        <Form.Item>
          <Checkbox
            name={field.name}
            ref={field.ref}
            checked={field.value}
            onBlur={field.onBlur}
            onChange={(event) => field.onChange(event.target.checked)}
          >
            Ghi nhớ đăng nhập
          </Checkbox>
        </Form.Item>
      )}
    />

    <Button type="primary" htmlType="submit" loading={isSubmitting} block>
      Đăng nhập
    </Button>
  </Form>
</form>
```

---

## 5. Hiệu năng & Best Practices của React Hook Form
- **Ưu tiên `useWatch` thay cho `watch()`:** Không gọi `watch()` ở component cha của form lớn gây re-render toàn bộ form mỗi khi gõ phím — dùng `useWatch({ control, name: 'fieldName' })` ở đúng component con cần đọc giá trị.
- **Đọc `formState` đúng cách:** Destructure trực tiếp các thuộc tính cần dùng (`const { isSubmitting, isDirty, errors } = formState`) để kích hoạt Proxy subscription; không truyền nguyên `formState` xuống dependency array của `useEffect` / `useMemo`.
- **Chế độ validate hợp lý:** Ưu tiên mặc định (`mode: 'onSubmit'`, `reValidateMode: 'onChange'`) hoặc `mode: 'onTouched'`; hạn chế `mode: 'all'` trên form dài gây nhấp nháy lỗi khi người dùng chưa nhập xong.
- **Disabled nút submit đúng trạng thái:** Luôn gắn `loading={isSubmitting || mutation.isPending}` (và `disabled={isSubmitting || mutation.isPending}`) để chặn double-submit.

---

## 6. Xử lý lỗi từ Server & Error Handling
- Khi API trả về lỗi gắn với một trường cụ thể (ví dụ email đã tồn tại, mật khẩu hiện tại không đúng), ánh xạ vào đúng trường bằng `setError('email', { type: 'server', message })`; lỗi chung toàn form đặt vào `setError('root', { type: 'server', message })` và hiển thị qua `<Alert type="error" />`.
- **Không dùng `try / catch` nuốt lỗi trong `onSubmit`:** Kết hợp với TanStack Query `useMutation` để quản lý luồng async và hiển thị lỗi nhất quán (xem [tanstack-query.md](./tanstack-query.md)).
