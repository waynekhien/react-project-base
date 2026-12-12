const TRAILING_SLASHES_PATTERN = /\/+$/

// Chuẩn hóa chuỗi bằng cách bỏ khoảng trắng đầu/cuối; trả về null nếu chuỗi rỗng
export function toNonEmptyText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null
  }

  const trimmedValue = value.trim()
  return trimmedValue.length > 0 ? trimmedValue : null
}

// Bỏ dấu gạch chéo dư ở cuối đường dẫn/URL; trả về chuỗi rỗng nếu không có giá trị
export function stripTrailingSlashes(value: string | null | undefined): string {
  const nonEmptyValue = toNonEmptyText(value)
  return nonEmptyValue ? nonEmptyValue.replace(TRAILING_SLASHES_PATTERN, '') : ''
}

// Chuẩn hóa chuỗi tìm kiếm: bỏ dấu tiếng Việt, chuyển chữ thường và gọn khoảng trắng
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim()
}

// Lọc danh sách theo từ khóa tìm kiếm (hỗ trợ tiếng Việt không dấu, không phân biệt hoa thường)
export function filterBySearchQuery<T>(
  items: readonly T[],
  keyword: string,
  getSearchFields: (item: T) => readonly string[],
): T[] {
  const normalizedQuery = normalizeSearchText(keyword)
  if (!normalizedQuery) {
    return [...items]
  }

  return items.filter((item) =>
    normalizeSearchText(getSearchFields(item).join(' ')).includes(normalizedQuery),
  )
}
