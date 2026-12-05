import { cookie, type CookieOptions } from '@/lib/cookie'

/** 访问令牌 Cookie 键（短有效期，配合 refresh token 轮换） */
export const TOKEN_KEY = 'token'
/** 刷新令牌 Cookie 键（长有效期） */
export const REFRESH_TOKEN_KEY = 'refresh-token'

/** 访问令牌有效期：15 分钟 */
const ACCESS_TOKEN_MAX_AGE = 15 * 60
/** 刷新令牌有效期：7 天 */
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60

/** 登录态失效（401）时派发的事件，供 AuthProvider 同步内存状态 */
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

/** 生产环境强制 secure，避免 HTTPS 站点上的令牌被明文传输 */
function tokenCookieOptions(maxAge: number): CookieOptions {
  return { maxAge, secure: import.meta.env.PROD, sameSite: 'lax' }
}

/** 是否已登录（仅判断本地是否存在凭证，真实有效性由后端校验） */
export function isAuthenticated(): boolean {
  return Boolean(getToken() || getRefreshToken())
}

/** 获取访问令牌 */
export function getToken(): string | undefined {
  return cookie.get(TOKEN_KEY)
}

/** 获取刷新令牌 */
export function getRefreshToken(): string | undefined {
  return cookie.get(REFRESH_TOKEN_KEY)
}

/** 保存访问令牌 */
export function setToken(token: string) {
  cookie.set(TOKEN_KEY, token, tokenCookieOptions(ACCESS_TOKEN_MAX_AGE))
}

/** 保存刷新令牌 */
export function setRefreshToken(token: string) {
  cookie.set(REFRESH_TOKEN_KEY, token, tokenCookieOptions(REFRESH_TOKEN_MAX_AGE))
}

/** 清除全部登录凭证（访问令牌 + 刷新令牌） */
export function clearToken() {
  cookie.del(TOKEN_KEY, tokenCookieOptions(ACCESS_TOKEN_MAX_AGE))
  cookie.del(REFRESH_TOKEN_KEY, tokenCookieOptions(REFRESH_TOKEN_MAX_AGE))
}

/** 通知全局登录态失效（由 axios 拦截器在 401 时调用） */
export function notifyUnauthorized() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
  }
}
