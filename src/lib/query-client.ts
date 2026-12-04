import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

/** 4xx 属于确定性失败，重试没有意义；网络 / 5xx 允许重试 2 次 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isAxiosError(error)) {
    const status = error.response?.status
    if (status && status >= 400 && status < 500) return false
  }
  return failureCount < 2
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
      },
    },
  })
}

/** 全局单例：Provider 与 auth store（登出时清缓存）共用同一实例 */
export const queryClient = createQueryClient()
