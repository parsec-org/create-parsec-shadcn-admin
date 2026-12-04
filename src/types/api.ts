/** 分页查询参数（后端约定可在此扩展排序、过滤字段） */
export interface PageParams {
  page?: number
  pageSize?: number
  keyword?: string
}

/** 分页响应结构 */
export interface PageResult<T> {
  list: T[]
  total: number
}
