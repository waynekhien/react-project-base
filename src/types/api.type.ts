export interface ApiSuccessResponse<TData> {
  success: true
  message: string
  data: TData
}

export interface PaginationMeta {
  page: number
  pageSize: number
  totalPages: number
  total: number
}

export interface ApiPaginatedResponse<TItem> {
  success: true
  message: string
  data: TItem[]
  meta: PaginationMeta
}

export interface ApiErrorResponse {
  success: false
  statusCode: number
  errorCode: string
  message: string | string[]
  details?: Record<string, string[]>
  timestamp?: string
}
