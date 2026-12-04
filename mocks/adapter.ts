import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

import type { ApiResponse } from '@/lib/axios'
import { matchMockRoute } from './handlers'

/**
 * 基于 axios adapter 的 Mock 层。
 * 命中 mock 路由的请求不会发出真实网络请求；未命中的请求透传给默认 adapter。
 */

const fallbackAdapter = axios.getAdapter(axios.defaults.adapter ?? ['xhr', 'http', 'fetch'])

const MOCK_DELAY = Number(import.meta.env.VITE_MOCK_DELAY ?? 300)

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function parseBody(data: unknown) {
  if (typeof data !== 'string') return data
  try {
    return JSON.parse(data)
  } catch {
    return data
  }
}

function readAuthorization(headers: InternalAxiosRequestConfig['headers']): string | undefined {
  if (!headers) return undefined
  const value = headers.get ? headers.get('Authorization') : undefined
  if (value) return String(value)
  return (headers as unknown as Record<string, unknown>).Authorization as string | undefined
}

export const mockAdapter: AxiosAdapter = async (config) => {
  const method = (config.method ?? 'get').toUpperCase()
  const pathname = (config.url ?? '').split('?')[0]
  const matched = matchMockRoute(method, pathname)

  if (!matched) {
    return fallbackAdapter(config)
  }

  await delay(MOCK_DELAY)

  const result = await matched.route.handler({
    method,
    path: pathname,
    params: {
      ...((config.params ?? {}) as Record<string, unknown>),
      ...matched.params,
    },
    body: parseBody(config.data),
    authorization: readAuthorization(config.headers),
  })

  const status = result.status ?? 200
  const response: AxiosResponse<ApiResponse> = {
    data: {
      code: result.code ?? 0,
      message: result.message ?? 'ok',
      data: result.data,
    },
    status,
    statusText: 'OK',
    headers: {},
    config,
    request: {},
  }

  if (status >= 400) {
    throw new AxiosError(
      result.message ?? 'Request failed',
      String(status),
      config,
      undefined,
      response,
    )
  }

  return response
}
