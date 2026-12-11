# Date & Time Handling Rules (`react-project-base`)

Áp dụng cho toàn bộ logic định dạng, phân tích (parse), so sánh, validate và hiển thị ngày/giờ (bao gồm `DatePicker`, bảng dữ liệu, form và payload API) trong dự án.

---

## 1. Tập trung toàn bộ định dạng & cấu hình thời gian tại `src/constants/date.constant.ts`
- **Cấm viết cứng chuỗi định dạng thời gian (Magic Strings)** như `'DD/MM/YYYY'`, `'MM-YYYY'`, `'YYYY-MM-DD'`, `'HH:mm'`, `'DD/MM/YYYY HH:mm'` trong component, hook, schema hay service.
- Mọi định dạng ngày/giờ, locale mặc định (`DATE_LOCALE`), biểu thức regex ngày (`CALENDAR_DATE_PATTERN`) và chuỗi fallback khi rỗng (`DATE_EMPTY_FALLBACK`) **bắt buộc** khai báo và lấy từ `src/constants/date.constant.ts`.
- Khi cần một định dạng mới chưa có trong bảng bên dưới, **bổ sung vào `DATE_FORMATS`** trong `src/constants/date.constant.ts` (và cập nhật bảng này) rồi import vào nơi sử dụng.

### Danh mục `DATE_FORMATS` hiện có

| Nhóm | Hằng số (`DATE_FORMATS.*`) | Giá trị | Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| **API** | `API_DATE` | `'YYYY-MM-DD'` | Giao tiếp API cho ngày lịch (không giờ, không múi giờ) |
| **API** | `API_MONTH` | `'YYYY-MM'` | Giao tiếp API cho bộ lọc / báo cáo theo tháng |
| **API** | `API_DATE_TIME` | `'YYYY-MM-DD HH:mm:ss'` | Giao tiếp API dạng ngày giờ chuẩn SQL |
| **API** | `API_ISO_DATE_TIME` | `'YYYY-MM-DDTHH:mm:ssZ'` | Chuỗi ISO-8601 có offset múi giờ |
| **Hiển thị ngày** | `DISPLAY_DATE` | `'DD/MM/YYYY'` | Hiển thị ngày chuẩn Việt Nam (`DatePicker`, bảng, chi tiết) |
| **Hiển thị ngày** | `DISPLAY_DATE_DASH` | `'DD-MM-YYYY'` | Hiển thị ngày phân tách bằng dấu gạch ngang |
| **Hiển thị ngày** | `DISPLAY_SHORT_DATE` | `'DD/MM'` | Hiển thị ngày/tháng ngắn gọn (biểu đồ, nhãn phụ) |
| **Hiển thị tháng/năm** | `DISPLAY_MONTH_YEAR` | `'MM/YYYY'` | Bộ lọc tháng/năm phân tách bằng `/` |
| **Hiển thị tháng/năm** | `DISPLAY_MONTH_YEAR_DASH` | `'MM-YYYY'` | Bộ lọc / hiển thị tháng/năm phân tách bằng `-` |
| **Hiển thị năm** | `DISPLAY_YEAR` | `'YYYY'` | Chọn hoặc hiển thị năm |
| **Hiển thị đầy đủ** | `DISPLAY_FULL_DATE` | `'dddd, DD/MM/YYYY'` | Hiển thị kèm thứ trong tuần (tiếng Việt) |
| **Hiển thị giờ** | `DISPLAY_TIME` | `'HH:mm'` | Giờ:phút (24h) |
| **Hiển thị giờ** | `DISPLAY_TIME_SECONDS` | `'HH:mm:ss'` | Giờ:phút:giây (24h) |
| **Hiển thị ngày giờ** | `DISPLAY_DATE_TIME` | `'DD/MM/YYYY HH:mm'` | Ngày giờ chuẩn Việt Nam (`createdAt`, `updatedAt`, nhật ký) |
| **Hiển thị ngày giờ** | `DISPLAY_DATE_TIME_SECONDS` | `'DD/MM/YYYY HH:mm:ss'` | Ngày giờ chi tiết tới giây (log, audit trail) |
| **Hiển thị ngày giờ** | `DISPLAY_DATE_TIME_DASH` | `'DD-MM-YYYY HH:mm'` | Ngày giờ phân tách bằng dấu gạch ngang |
| **Hiển thị ngày giờ** | `DISPLAY_TIME_DATE` | `'HH:mm DD/MM/YYYY'` | Giờ trước ngày sau (thông báo, dòng thời gian) |

---

## 2. Duy nhất `src/lib/date.ts` được phép import & khởi tạo `dayjs`
- **Cấm import trực tiếp `dayjs` hoặc `dayjs/*`** (plugin, locale) ở bất kỳ file nào khác ngoài `src/lib/date.ts` (kể cả trong `src/pages/`, `src/components/`, `src/hooks/`, `src/providers/`, `src/schemas/`, `src/services/`).
- **Cấm tự gọi `dayjs(...)` rải rác trong các file nghiệp vụ** — thay vào đó chỉ import và gọi các hàm tiện ích sẵn có từ `src/lib/date.ts` (và nếu cần kiểu `Dayjs`, dùng `import type { Dayjs } from '../lib/date.ts'`).
- Khi phát sinh nghiệp vụ thời gian mới (ví dụ: tính khoảng ngày, kiểm tra quá hạn, `disabledDate` theo quy tắc mới, format thời gian tương đối...), **viết thêm hàm thuần có tên tường minh trong `src/lib/date.ts`** rồi import ra dùng chung.
- **Linter enforce:** `no-restricted-imports` trong `.oxlintrc.json` chặn mọi import từ `'dayjs'` và `'dayjs/*'` trên toàn dự án, chỉ mở ngoại lệ cho duy nhất `src/lib/date.ts`.

**❌ Không được:**
```tsx
import { DatePicker } from 'antd'
import dayjs from 'dayjs'
import 'dayjs/locale/vi'

function UserProfileDate({ value }: { value: string | null }) {
  return (
    <DatePicker
      format="DD/MM/YYYY"
      value={value ? dayjs(value) : null}
      disabledDate={(current) => current.isAfter(dayjs().endOf('day'))}
    />
  )
}
```

**✅ Đúng:**
```tsx
import { DatePicker } from 'antd'
import { DATE_FORMATS } from '../constants/date.constant.ts'
import {
  formatDayjsToApiDate,
  isDateOutsideBirthRange,
  parseApiDateToDayjs,
} from '../lib/date.ts'

function UserProfileDate({
  value,
  onChange,
}: {
  value: string | null
  onChange: (nextValue: string | null) => void
}) {
  return (
    <DatePicker
      format={DATE_FORMATS.DISPLAY_DATE}
      value={parseApiDateToDayjs(value)}
      disabledDate={isDateOutsideBirthRange}
      onChange={(date) => onChange(formatDayjsToApiDate(date))}
    />
  )
}
```

---

## 3. Các hàm tiện ích chuẩn trong `src/lib/date.ts`

Ưu tiên tái sử dụng các hàm có sẵn trước khi viết mới:

- **Khởi tạo locale (chỉ gọi tại `AntdProvider`):**
  - `configureDateLocale(locale?)`
- **Hiển thị chuỗi thời gian (bảng, card, chi tiết):**
  - `formatDate(value, format = DATE_FORMATS.DISPLAY_DATE, fallback = DATE_EMPTY_FALLBACK)` — tự động parse an toàn cả ngày lịch `YYYY-MM-DD` (không lệch múi giờ) lẫn ISO timestamp (`createdAt`, `updatedAt`).
  - `getCurrentDateFormatted(format = DATE_FORMATS.DISPLAY_DATE)`
- **Tích hợp Ant Design `DatePicker` & React Hook Form:**
  - `parseApiDateToDayjs(value)` — chuyển chuỗi `YYYY-MM-DD | null` sang `Dayjs | null` cho `DatePicker`.
  - `parseDateToDayjs(value, inputFormat?)` — chuyển chuỗi theo định dạng bất kỳ trong `DATE_FORMATS` (ví dụ `DATE_FORMATS.DISPLAY_MONTH_YEAR_DASH`) sang `Dayjs | null`.
  - `formatDayjsToApiDate(value)` — chuyển `Dayjs | null` về chuỗi `YYYY-MM-DD | null` gửi lên API.
  - `formatDayjs(value, format = DATE_FORMATS.API_DATE)` — chuyển `Dayjs | null` về bất kỳ định dạng nào trong `DATE_FORMATS`.
- **Kiểm tra hợp lệ & `disabledDate`:**
  - `parseCalendarDate(value)` & `isCalendarDateInFuture(parts)` — dùng cho Zod schema validate ngày lịch.
  - `isDateAfterToday(current)`, `isDateBeforeToday(current)`, `isDateOutsideBirthRange(current)`.

---

## 4. Lưu trữ Form State & Phòng tránh lỗi múi giờ
- **Form state luôn lưu chuỗi chuẩn (`string | null`), không lưu object `Dayjs`:** Giúp Zod validate trực tiếp khớp contract API và `isDirty` của `react-hook-form` so sánh chính xác tuyệt đối.
- **Không dùng `new Date('YYYY-MM-DD')` để xử lý ngày lịch:** JavaScript parse chuỗi `YYYY-MM-DD` theo UTC midnight, dễ gây lệch sang ngày hôm trước ở các múi giờ âm. Luôn dùng `parseCalendarDate` / `parseApiDateToDayjs` / `formatDate` từ `src/lib/date.ts`.
