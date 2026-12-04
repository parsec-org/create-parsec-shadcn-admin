import { http } from '@/lib/axios'
import type { PageParams, PageResult } from '@/types/api'

/** 用户实体（字段以后端 /users 返回为准） */
export interface User {
  id: string
  name: string
  email: string
  /** 角色编码；后端可能返回内置角色以外的值，展示时不要直接当 i18n key 用 */
  role: string
  status: 'active' | 'disabled'
  /** 创建时间，格式 `YYYY-MM-DD HH:mm:ss` */
  createdAt: string
}

/** 新建 / 编辑用户的入参 */
export interface UserInput {
  name: string
  email: string
  role: string
  status: User['status']
}

/** 分页查询用户 */
export function getUsers(params: PageParams = {}) {
  return http.get<PageResult<User>>('/users', { params })
}

/** 查询用户详情 */
export function getUserById(id: string) {
  return http.get<User>(`/users/${id}`)
}

/** 新建用户 */
export function createUser(data: UserInput) {
  return http.post<User>('/users', data)
}

/** 更新用户 */
export function updateUser(id: string, data: Partial<UserInput>) {
  return http.put<User>(`/users/${id}`, data)
}

/** 删除用户 */
export function deleteUser(id: string) {
  return http.delete<void>(`/users/${id}`)
}
