import { cookie } from '@/lib/cookie'

/** 登录凭证 Cookie 键 */
export const TOKEN_KEY = 'token'

/** 登录态失效（401）时派发的事件，供 AuthProvider 同步内存状态 */
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

/** 是否已登录（仅判断本地是否存在凭证，真实有效性由后端校验） */
export function isAuthenticated(): boolean {
  return Boolean(cookie.get(TOKEN_KEY))
}

/** 获取登录凭证 */
export function getToken(): string | undefined {
  return cookie.get(TOKEN_KEY)
}

/** 保存登录凭证 */
export function setToken(token: string) {
  cookie.set(TOKEN_KEY, token)
}

/** 清除登录凭证 */
export function clearToken() {
  cookie.del(TOKEN_KEY)
}

/** 通知全局登录态失效（由 axios 拦截器在 401 时调用） */
export function notifyUnauthorized() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
  }
}
