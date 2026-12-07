// Chuẩn hóa chuỗi bằng cách bỏ khoảng trắng đầu/cuối; trả về null nếu chuỗi rỗng
export function toNonEmptyText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null
  }

  const trimmedValue = value.trim()
  return trimmedValue.length > 0 ? trimmedValue : null
}
