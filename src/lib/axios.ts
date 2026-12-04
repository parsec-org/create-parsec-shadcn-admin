import axios from 'axios'
import type { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios'
import { createIntl, createIntlCache } from 'react-intl'
import { toast } from 'sonner'

import { LOCALE_KEY, messages, type Locale } from '@/i18n/context'
import { clearToken, getToken, isAuthenticated, notifyUnauthorized } from '@/lib/auth'
import { cookie } from '@/lib/cookie'
import { reportError } from '@/lib/error-reporter'
import { doneProgress, startProgress } from '@/lib/progress'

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
 * 生产环境必须关闭：否则真实的业务失败会被当作成功。
 */
const TRUST_HTTP_STATUS = import.meta.env.VITE_API_TRUST_HTTP_STATUS === 'true'

/** 401 并发去重：避免多个请求同时触发多次跳转 */
let unauthorizedHandled = false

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
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    doneProgress()
    return Promise.reject(error)
  },
)

// 响应拦截器：统一处理业务码与 HTTP 错误，并结束进度条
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
    return response
  },
  (error: AxiosError<ApiResponse>) => {
    doneProgress()
    const intl = getIntl()
    const status = error.response?.status
    let message = error.message || intl.formatMessage({ id: 'error.network' })

    if (status === 401) {
      message = intl.formatMessage({ id: 'error.unauthorized' })
      handleUnauthorized()
    } else if (status === 403) {
      message = intl.formatMessage({ id: 'error.forbiddenRequest' })
      // 已登录但接口返回 403 → 跳转 403 页面
      if (isAuthenticated()) {
        void import('@/router').then(({ router }) => {
          if (router.state.location.pathname !== '/403') {
            void router.navigate('/403')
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
