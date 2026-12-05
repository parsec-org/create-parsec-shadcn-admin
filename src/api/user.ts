import { http } from '@/lib/axios'
import type { PageParams, PageResult } from '@/types/api'
import type { components } from '@/types/api.generated'

type ApiUser = components['schemas']['User']
type ApiUserInput = components['schemas']['UserInput']

/** 请求可选项：signal 用于组件卸载 / 参数变化时取消在途请求 */
export interface RequestOptions {
  signal?: AbortSignal
}

/** 用户实体：字段来自 OpenAPI 契约，role 放宽为 string 以兼容后端新增角色 */
export interface User extends Omit<ApiUser, 'role'> {
  role: string
}

/** 新建 / 编辑用户的入参（基于 OpenAPI 契约，role 同样放宽） */
export interface UserInput extends Omit<ApiUserInput, 'role'> {
  role: string
}

/** 分页查询用户 */
export function getUsers(params: PageParams = {}, options: RequestOptions = {}) {
  return http.get<PageResult<User>>('/users', { params, signal: options.signal })
}

/** 查询用户详情 */
export function getUserById(id: string, options: RequestOptions = {}) {
  return http.get<User>(`/users/${id}`, { signal: options.signal })
}

/** 新建用户 */
export function createUser(data: UserInput, options: RequestOptions = {}) {
  return http.post<User>('/users', data, { signal: options.signal })
}

/** 更新用户 */
export function updateUser(id: string, data: Partial<UserInput>, options: RequestOptions = {}) {
  return http.put<User>(`/users/${id}`, data, { signal: options.signal })
}

/** 删除用户 */
export function deleteUser(id: string, options: RequestOptions = {}) {
  return http.delete<void>(`/users/${id}`, { signal: options.signal })
}
