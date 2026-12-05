import { http } from '@/lib/axios'
import type { AuthUser, LoginParams, LoginResult, RefreshResult } from '@/types/auth'

/** 账号密码登录 */
export function login(data: LoginParams) {
  return http.post<LoginResult>('/auth/login', data)
}

/** 申请重置密码：向注册邮箱发送重置链接 */
export function requestPasswordReset(email: string) {
  return http.post<void>('/auth/forgot-password', { email })
}

/** 刷新访问令牌：标记跳过刷新拦截，避免 401 递归 */
export function refreshAccessToken(refreshToken: string) {
  return http.post<RefreshResult>(
    '/auth/refresh',
    { refreshToken },
    { headers: { 'X-Skip-Refresh': '1' } },
  )
}

/** 获取当前登录用户信息（含角色与权限码） */
export function getProfile() {
  return http.get<AuthUser>('/auth/profile')
}

/** 退出登录（服务端注销会话，失败不影响前端清理） */
export function logout() {
  return http.post<void>('/auth/logout')
}
