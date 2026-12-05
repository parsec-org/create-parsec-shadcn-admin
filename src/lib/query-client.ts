import { QueryCache, QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { createIntl, createIntlCache } from 'react-intl'
import { toast } from 'sonner'

import { LOCALE_KEY, messages, type Locale } from '@/i18n/context'
import { cookie } from '@/lib/cookie'
import { handleServerError } from '@/lib/error-reporter'

/** 4xx 属于确定性失败，重试没有意义；网络 / 5xx 允许重试 2 次 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isAxiosError(error)) {
    const status = error.response?.status
    if (status && status >= 400 && status < 500) return false
  }
  return failureCount < 2
}

// 非组件环境的国际化：按当前语言创建 intl 实例
const intlCache = createIntlCache()

function getIntl() {
  const stored = cookie.get(LOCALE_KEY)
  const locale: Locale = stored === 'zh-CN' || stored === 'en-US' ? stored : 'zh-CN'
  return createIntl({ locale, messages: messages[locale], defaultLocale: 'zh-CN' }, intlCache)
}

/**
 * HTTP 错误的 toast / 跳转由 axios 拦截器统一负责，避免重复提示。
 * 这里只在生产环境为 5xx 补充错误页跳转。
 */
function navigateToServerError() {
  if (!import.meta.env.PROD) return
  void import('@/router').then(({ router }) => {
    if (router.state.location.pathname !== '/internal-server-error') {
      void router.navigate('/internal-server-error', { replace: true })
    }
  })
}

/** 非 HTTP 错误：上报一次并给出本地化提示 */
function handleNonHttpError(error: unknown, scope: 'query' | 'mutation') {
  handleServerError(error, { scope })
  toast.error(getIntl().formatMessage({ id: 'error.requestFailed' }))
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: 0,
        onError: (error) => {
          if (isAxiosError(error)) return
          handleNonHttpError(error, 'mutation')
        },
      },
    },
    queryCache: new QueryCache({
      onError: (error) => {
        if (isAxiosError(error)) {
          const status = error.response?.status
          if (status && status >= 500) navigateToServerError()
          return
        }
        handleNonHttpError(error, 'query')
      },
    }),
  })
}

/** 全局单例：Provider 与 auth store（登出时清缓存）共用同一实例 */
export const queryClient = createQueryClient()
