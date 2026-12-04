import { http } from '@/lib/axios'
import type { AuthUser, LoginParams, LoginResult } from '@/types/auth'

/** 账号密码登录 */
export function login(data: LoginParams) {
  return http.post<LoginResult>('/auth/login', data)
}

/** 获取当前登录用户信息（含角色与权限码） */
export function getProfile() {
  return http.get<AuthUser>('/auth/profile')
}

/** 退出登录（服务端注销会话，失败不影响前端清理） */
export function logout() {
  return http.post<void>('/auth/logout')
}
