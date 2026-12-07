/** 分页查询参数（后端约定可在此扩展排序、过滤字段） */
export interface PageParams {
  page?: number
  pageSize?: number
  keyword?: string
  /** 按状态精确筛选，空字符串表示不过滤 */
  status?: string
  /** 按角色精确筛选，空字符串表示不过滤 */
  role?: string
}

/** 分页响应结构 */
export interface PageResult<T> {
  list: T[]
  total: number
}
