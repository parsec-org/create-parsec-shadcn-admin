import axios from 'axios'
import type {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios'
import { createIntl, createIntlCache } from 'react-intl'
import { toast } from 'sonner'

import { LOCALE_KEY, messages, type Locale } from '@/i18n/context'
import { recordAudit } from '@/lib/audit'
import {
  clearToken,
  getRefreshToken,
  getToken,
  isAuthenticated,
  notifyUnauthorized,
  setRefreshToken,
  setToken,
} from '@/lib/auth'
import { cookie } from '@/lib/cookie'
import { reportError } from '@/lib/error-reporter'
import { doneProgress, startProgress } from '@/lib/progress'
import { getTenantId, TENANT_HEADER } from '@/lib/tenant'
import type { RefreshResult } from '@/types/auth'

/** 携带审计计时信息的请求配置 */
type AuditedConfig = InternalAxiosRequestConfig & { _auditStart?: number }

/** 后端统一响应结构（按团队后端约定调整） */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

/** 业务成功状态码（按团队后端约定调整） */
const SUCCESS_CODES = [0, 200]

/**
 * 是否跳过业务码校验、仅信任 HTTP 状态码。
 * Apifox 等「只描述 schema」的在线 Mock 会给 code / message 生成随机值
 * （实测 code 会在 0 / 200 / 40100 / 40400 之间随机），业务码不可用，
 * 联调时可临时开启 VITE_API_TRUST_HTTP_STATUS=true 走通流程。
 * 生产构建一律忽略该开关（vite.config.ts 还会在构建期断言禁止开启），
 * 否则真实的业务失败会被当作成功。
 */
const TRUST_HTTP_STATUS =
  import.meta.env.DEV && import.meta.env.VITE_API_TRUST_HTTP_STATUS === 'true'

/** 标记刷新请求本身，避免 401 递归刷新 */
const SKIP_REFRESH_HEADER = 'X-Skip-Refresh'

/** 登录态失效跳转去重：避免多个请求同时触发多次跳转 */
let unauthorizedHandled = false

/** 刷新令牌并发去重：同一时刻只发一个刷新请求，其余请求排队重放 */
interface QueuedRequest {
  config: InternalAxiosRequestConfig
  resolve: (value: unknown) => void
  reject: (reason?: unknown) => void
}
let isRefreshing = false
let queue: QueuedRequest[] = []

function flushQueue(error: unknown, token?: string) {
  const pending = queue
  queue = []
  for (const item of pending) {
    if (error || !token) {
      item.reject(error ?? new Error('refresh failed'))
      continue
    }
    item.config.headers.Authorization = `Bearer ${token}`
    item.resolve(service.request(item.config))
  }
}

function shouldSkipRefresh(config?: InternalAxiosRequestConfig): boolean {
  return config?.headers?.get?.(SKIP_REFRESH_HEADER) === '1'
}

/** 用 refresh token 换取新的访问令牌；轮换响应中的 refresh token 时一并更新 */
async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error('refresh token missing')

  // 直接用 service 而非 http.post：http 是本模块导出的封装，避免自引用
  const response = await service.post<ApiResponse<RefreshResult>>(
    '/auth/refresh',
    { refreshToken },
    { headers: { [SKIP_REFRESH_HEADER]: '1' } },
  )
  const result = response.data.data
  setToken(result.token)
  if (result.refreshToken) setRefreshToken(result.refreshToken)
  return result.token
}

// 非组件环境（如拦截器）的国际化：按当前语言创建 intl 实例
const intlCache = createIntlCache()

function getIntl() {
  const stored = cookie.get(LOCALE_KEY)
  const locale: Locale = stored === 'zh-CN' || stored === 'en-US' ? stored : 'zh-CN'
  return createIntl({ locale, messages: messages[locale], defaultLocale: 'zh-CN' }, intlCache)
}

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 15_000,
})

/** 登录态失效：清凭证 → 通知 AuthProvider → 跳转登录页（带并发去重） */
function handleUnauthorized() {
  clearToken()
  notifyUnauthorized()

  if (unauthorizedHandled) return
  unauthorizedHandled = true

  // 延迟导入 router，避免循环依赖
  void import('@/router').then(({ router }) => {
    if (router.state.location.pathname !== '/login') {
      void router.navigate('/login', { replace: true })
    }
  })
}

// 请求拦截器：注入 token 并开启顶部进度条
service.interceptors.request.use(
  (config) => {
    startProgress()
    if (!shouldSkipRefresh(config)) {
      const token = getToken()
      if (token) config.headers.Authorization = `Bearer ${token}`
    }
    const tenantId = getTenantId()
    if (tenantId) config.headers[TENANT_HEADER] = tenantId
    ;(config as AuditedConfig)._auditStart = performance.now()
    return config
  },
  (error) => {
    doneProgress()
    return Promise.reject(error)
  },
)

// 响应拦截器：统一处理业务码、401 刷新重放与 HTTP 错误，并结束进度条
service.interceptors.response.use(
  (response) => {
    doneProgress()
    unauthorizedHandled = false

    if (TRUST_HTTP_STATUS) return response

    const res = response.data as ApiResponse
    if (!SUCCESS_CODES.includes(res.code)) {
      const message = res.message || getIntl().formatMessage({ id: 'error.requestFailed' })
      toast.error(message)
      return Promise.reject(new Error(message))
    }

    const audited = response.config as AuditedConfig
    const method = (audited.method ?? 'GET').toUpperCase()
    // 只记录写操作，避免 GET 成功请求淹没审计日志
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      recordAudit({
        type: 'request',
        action: `${method} ${audited.url ?? ''}`,
        status: 'success',
        target: audited.url,
        actor: { tenantId: getTenantId() },
        metadata: {
          status: response.status,
          durationMs: Math.round(performance.now() - (audited._auditStart ?? performance.now())),
        },
      })
    }
    return response
  },
  async (error: AxiosError<ApiResponse>) => {
    doneProgress()
    const intl = getIntl()
    const status = error.response?.status
    const config = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    // 访问令牌过期：用刷新令牌续期，并自动重放原请求（含并发请求）
    if (
      status === 401 &&
      config &&
      !shouldSkipRefresh(config) &&
      !config._retry &&
      getRefreshToken()
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ config, resolve, reject })
        })
      }

      isRefreshing = true
      try {
        const token = await refreshAccessToken()
        flushQueue(null, token)
        config.headers.Authorization = `Bearer ${token}`
        config._retry = true
        return service.request(config)
      } catch (refreshError) {
        flushQueue(refreshError)
        handleUnauthorized()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    let message = error.message || intl.formatMessage({ id: 'error.network' })

    if (status === 304) {
      message = intl.formatMessage({ id: 'error.notModified' })
    } else if (status === 401) {
      message = intl.formatMessage({ id: 'error.unauthorized' })
      handleUnauthorized()
    } else if (status === 403) {
      message = intl.formatMessage({ id: 'error.forbiddenRequest' })
      // 已登录但接口返回 403 → 跳转禁止访问页面
      if (isAuthenticated()) {
        void import('@/router').then(({ router }) => {
          if (router.state.location.pathname !== '/forbidden') {
            void router.navigate('/forbidden')
          }
        })
      }
    } else if (status === 404) {
      message = intl.formatMessage({ id: 'error.notFoundRequest' })
    } else if (status && status >= 500) {
      message = intl.formatMessage({ id: 'error.server' })
    } else {
      message = error.response?.data?.message || message
    }

    // 网络异常与 5xx 上报，4xx 属于预期内的业务失败，不上报
    if (!status || status >= 500) {
      reportError(error, { scope: 'http', status, url: error.config?.url })
    }

    recordAudit({
      type: 'request',
      action: `${(config?.method ?? 'GET').toUpperCase()} ${config?.url ?? ''}`,
      status: 'failure',
      target: config?.url,
      actor: { tenantId: getTenantId() },
      metadata: { status, message },
    })

    toast.error(message)
    return Promise.reject(error)
  },
)

/** 核心请求方法，直接返回业务数据 data */
async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await service.request<ApiResponse<T>>(config)
  return response.data.data
}

/** 类型化的请求客户端 */
export const http = {
  get<T>(url: string, config?: AxiosRequestConfig) {
    return request<T>({ ...config, method: 'GET', url })
  },
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, method: 'POST', url, data })
  },
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, method: 'PUT', url, data })
  },
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return request<T>({ ...config, method: 'PATCH', url, data })
  },
  delete<T>(url: string, config?: AxiosRequestConfig) {
    return request<T>({ ...config, method: 'DELETE', url })
  },
}

export default service
