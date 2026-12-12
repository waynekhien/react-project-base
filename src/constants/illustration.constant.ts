import { HTTP_STATUS } from './api.constant.ts'

export const ErrorStateCode = {
  BAD_REQUEST: HTTP_STATUS.BAD_REQUEST,
  UNAUTHORIZED: HTTP_STATUS.UNAUTHORIZED,
  FORBIDDEN: HTTP_STATUS.FORBIDDEN,
  NOT_FOUND: HTTP_STATUS.NOT_FOUND,
  INTERNAL_SERVER_ERROR: HTTP_STATUS.INTERNAL_SERVER_ERROR,
} as const

export type ErrorStateCode = (typeof ErrorStateCode)[keyof typeof ErrorStateCode]

export const IllustrationAltKey = {
  APP_DEVELOPMENT: 'illustrations.appDevelopment',
  SESSION_SECURITY: 'illustrations.sessionSecurity',
  EMPTY_SEARCH: 'illustrations.emptySearch',
  ERROR_400: 'illustrations.error400',
  ERROR_401: 'illustrations.error401',
  ERROR_403: 'illustrations.error403',
  ERROR_404: 'illustrations.error404',
  ERROR_500: 'illustrations.error500',
} as const

export type IllustrationAltKey = (typeof IllustrationAltKey)[keyof typeof IllustrationAltKey]

export const ErrorStateTitleKey = {
  BAD_REQUEST: 'errors.400.title',
  UNAUTHORIZED: 'errors.401.title',
  FORBIDDEN: 'errors.403.title',
  NOT_FOUND: 'errors.404.title',
  INTERNAL_SERVER_ERROR: 'errors.500.title',
} as const

export type ErrorStateTitleKey = (typeof ErrorStateTitleKey)[keyof typeof ErrorStateTitleKey]

export const ErrorStateDescriptionKey = {
  BAD_REQUEST: 'errors.400.description',
  UNAUTHORIZED: 'errors.401.description',
  FORBIDDEN: 'errors.403.description',
  NOT_FOUND: 'errors.404.description',
  INTERNAL_SERVER_ERROR: 'errors.500.description',
} as const

export type ErrorStateDescriptionKey =
  (typeof ErrorStateDescriptionKey)[keyof typeof ErrorStateDescriptionKey]

export interface IllustrationAsset {
  src: string
  altKey: IllustrationAltKey
}

export interface ErrorStatePreset {
  illustration: IllustrationAsset
  titleKey: ErrorStateTitleKey
  descriptionKey: ErrorStateDescriptionKey
}

export const APP_ILLUSTRATIONS = {
  APP_DEVELOPMENT: {
    src: '/image/app-development.svg',
    altKey: IllustrationAltKey.APP_DEVELOPMENT,
  },
  SESSION_SECURITY: {
    src: '/image/session-security.svg',
    altKey: IllustrationAltKey.SESSION_SECURITY,
  },
  EMPTY_SEARCH: {
    src: '/image/empty-search.svg',
    altKey: IllustrationAltKey.EMPTY_SEARCH,
  },
  ERROR_400: {
    src: '/image/400-bad-request.svg',
    altKey: IllustrationAltKey.ERROR_400,
  },
  ERROR_401: {
    src: '/image/401-unauthorize.svg',
    altKey: IllustrationAltKey.ERROR_401,
  },
  ERROR_403: {
    src: '/image/403-forbidden.svg',
    altKey: IllustrationAltKey.ERROR_403,
  },
  ERROR_404: {
    src: '/image/404-error.svg',
    altKey: IllustrationAltKey.ERROR_404,
  },
  ERROR_500: {
    src: '/image/500-server-error.svg',
    altKey: IllustrationAltKey.ERROR_500,
  },
} as const

export const ERROR_STATE_PRESETS: Readonly<Record<ErrorStateCode, ErrorStatePreset>> = {
  [ErrorStateCode.BAD_REQUEST]: {
    illustration: APP_ILLUSTRATIONS.ERROR_400,
    titleKey: ErrorStateTitleKey.BAD_REQUEST,
    descriptionKey: ErrorStateDescriptionKey.BAD_REQUEST,
  },
  [ErrorStateCode.UNAUTHORIZED]: {
    illustration: APP_ILLUSTRATIONS.ERROR_401,
    titleKey: ErrorStateTitleKey.UNAUTHORIZED,
    descriptionKey: ErrorStateDescriptionKey.UNAUTHORIZED,
  },
  [ErrorStateCode.FORBIDDEN]: {
    illustration: APP_ILLUSTRATIONS.ERROR_403,
    titleKey: ErrorStateTitleKey.FORBIDDEN,
    descriptionKey: ErrorStateDescriptionKey.FORBIDDEN,
  },
  [ErrorStateCode.NOT_FOUND]: {
    illustration: APP_ILLUSTRATIONS.ERROR_404,
    titleKey: ErrorStateTitleKey.NOT_FOUND,
    descriptionKey: ErrorStateDescriptionKey.NOT_FOUND,
  },
  [ErrorStateCode.INTERNAL_SERVER_ERROR]: {
    illustration: APP_ILLUSTRATIONS.ERROR_500,
    titleKey: ErrorStateTitleKey.INTERNAL_SERVER_ERROR,
    descriptionKey: ErrorStateDescriptionKey.INTERNAL_SERVER_ERROR,
  },
}
