import { toNonEmptyText } from './string.ts'

const WHITESPACE_SPLIT_PATTERN = /\s+/
const AVATAR_INITIALS_MAX_LENGTH = 2
const AVATAR_LOCALE = 'vi-VN'

// Tạo 2 ký tự đại diện từ tên người dùng:
// - Tên từ 2 từ trở lên: lấy ký tự đầu của 2 từ đầu tiên ("Nguyễn Gia Khiên" -> "NG")
// - Tên 1 từ: lấy 2 ký tự đầu tiên ("Test1" -> "TE")
export function getAvatarInitials(name: string | null | undefined): string {
  const normalizedName = toNonEmptyText(name)
  if (normalizedName === null) {
    return ''
  }

  const words = normalizedName.split(WHITESPACE_SPLIT_PATTERN)
  if (words.length >= AVATAR_INITIALS_MAX_LENGTH) {
    const firstChar = Array.from(words[0] ?? '')[0] ?? ''
    const secondChar = Array.from(words[1] ?? '')[0] ?? ''
    return `${firstChar}${secondChar}`.toLocaleUpperCase(AVATAR_LOCALE)
  }

  const singleWordChars = Array.from(words[0] ?? '').slice(0, AVATAR_INITIALS_MAX_LENGTH)
  return singleWordChars.join('').toLocaleUpperCase(AVATAR_LOCALE)
}
