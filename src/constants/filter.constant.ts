// Các khóa query param chuẩn dùng chung cho bộ lọc URL (nuqs) trên toàn ứng dụng
export const FILTER_QUERY_KEY = {
  SEARCH: 'search',
  PAGE: 'page',
  PAGE_SIZE: 'pageSize',
  SORT_BY: 'sortBy',
  SORT_ORDER: 'sortOrder',
} as const

export const DEFAULT_FILTER_PAGINATION = {
  PAGE: 1,
  PAGE_SIZE: 10,
} as const

export const FILTER_PAGINATION_KEYS: readonly [
  typeof FILTER_QUERY_KEY.PAGE,
  typeof FILTER_QUERY_KEY.PAGE_SIZE,
] = [FILTER_QUERY_KEY.PAGE, FILTER_QUERY_KEY.PAGE_SIZE]
