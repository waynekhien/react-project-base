import { HTTP_STATUS } from './api.constant.ts'

export const ErrorStateCode = {
  BAD_REQUEST: HTTP_STATUS.BAD_REQUEST,
  UNAUTHORIZED: HTTP_STATUS.UNAUTHORIZED,
  FORBIDDEN: HTTP_STATUS.FORBIDDEN,
  NOT_FOUND: HTTP_STATUS.NOT_FOUND,
  INTERNAL_SERVER_ERROR: HTTP_STATUS.INTERNAL_SERVER_ERROR,
} as const

export type ErrorStateCode = (typeof ErrorStateCode)[keyof typeof ErrorStateCode]

export interface IllustrationAsset {
  src: string
  alt: string
}

export interface ErrorStatePreset {
  illustration: IllustrationAsset
  title: string
  description: string
}

export const APP_ILLUSTRATIONS = {
  APP_DEVELOPMENT: {
    src: '/image/app-development.svg',
    alt: 'Minh họa tính năng đang phát triển',
  },
  SESSION_SECURITY: {
    src: '/image/session-security.svg',
    alt: 'Minh họa bảo mật phiên đăng nhập đa thiết bị',
  },
  EMPTY_SEARCH: {
    src: '/image/empty-search.svg',
    alt: 'Minh họa không tìm thấy kết quả tìm kiếm',
  },
  ERROR_400: {
    src: '/image/400-bad-request.svg',
    alt: 'Minh họa lỗi yêu cầu không hợp lệ (400)',
  },
  ERROR_401: {
    src: '/image/401-unauthorize.svg',
    alt: 'Minh họa lỗi chưa xác thực (401)',
  },
  ERROR_403: {
    src: '/image/403-forbidden.svg',
    alt: 'Minh họa lỗi không có quyền truy cập (403)',
  },
  ERROR_404: {
    src: '/image/404-error.svg',
    alt: 'Minh họa lỗi không tìm thấy trang (404)',
  },
  ERROR_500: {
    src: '/image/500-server-error.svg',
    alt: 'Minh họa lỗi máy chủ (500)',
  },
} as const

export const ERROR_STATE_PRESETS: Readonly<Record<ErrorStateCode, ErrorStatePreset>> = {
  [ErrorStateCode.BAD_REQUEST]: {
    illustration: APP_ILLUSTRATIONS.ERROR_400,
    title: 'Yêu cầu không hợp lệ',
    description:
      'Dữ liệu hoặc đường dẫn bạn gửi lên không đúng định dạng. Vui lòng kiểm tra lại và thử lại.',
  },
  [ErrorStateCode.UNAUTHORIZED]: {
    illustration: APP_ILLUSTRATIONS.ERROR_401,
    title: 'Chưa xác thực phiên đăng nhập',
    description:
      'Phiên đăng nhập của bạn không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.',
  },
  [ErrorStateCode.FORBIDDEN]: {
    illustration: APP_ILLUSTRATIONS.ERROR_403,
    title: 'Không có quyền truy cập',
    description: 'Tài khoản của bạn không có quyền xem hoặc thực hiện thao tác trên nội dung này.',
  },
  [ErrorStateCode.NOT_FOUND]: {
    illustration: APP_ILLUSTRATIONS.ERROR_404,
    title: 'Không tìm thấy trang',
    description: 'Trang hoặc tài nguyên bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.',
  },
  [ErrorStateCode.INTERNAL_SERVER_ERROR]: {
    illustration: APP_ILLUSTRATIONS.ERROR_500,
    title: 'Đã xảy ra lỗi hệ thống',
    description:
      'Máy chủ đang gặp sự cố hoặc không thể xử lý yêu cầu lúc này. Vui lòng thử lại sau.',
  },
}

export const ERROR_STATE_ACTION_COPY = {
  BACK_HOME: 'Về trang chủ',
} as const

export const PAGE_IN_DEVELOPMENT_COPY = {
  TITLE: 'Tính năng đang phát triển',
  DESCRIPTION: 'Nội dung của trang này đang được hoàn thiện và sẽ sớm ra mắt.',
} as const

export const EMPTY_SEARCH_COPY = {
  TITLE: 'Không tìm thấy kết quả phù hợp',
} as const
