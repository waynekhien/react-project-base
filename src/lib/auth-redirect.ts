import { ROUTES } from '../constants/routes.constant.ts'

const PROTOCOL_RELATIVE_PREFIX = '//'
const AUTH_ROUTE_PREFIX = `${ROUTES.AUTH}/`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSafeInternalPathname(pathname: string): boolean {
  if (!pathname.startsWith('/') || pathname.startsWith(PROTOCOL_RELATIVE_PREFIX)) {
    return false
  }

  return pathname !== ROUTES.AUTH && !pathname.startsWith(AUTH_ROUTE_PREFIX)
}

// Trích xuất đường dẫn quay lại an toàn từ location.state.from sau khi đăng nhập
export function resolvePostLoginRedirect(locationState: unknown): string {
  if (!isRecord(locationState) || !('from' in locationState)) {
    return ROUTES.HOME
  }

  const { from } = locationState
  if (!isRecord(from) || typeof from.pathname !== 'string') {
    return ROUTES.HOME
  }

  if (!isSafeInternalPathname(from.pathname)) {
    return ROUTES.HOME
  }

  const search = typeof from.search === 'string' ? from.search : ''
  const hash = typeof from.hash === 'string' ? from.hash : ''

  return `${from.pathname}${search}${hash}`
}
