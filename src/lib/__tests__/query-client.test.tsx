import type { PropsWithChildren } from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClientProvider, useMutation, useQuery } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { IntlProvider } from 'react-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'

import zhCN from '@/i18n/locales/zh-CN'
import { setErrorReporters } from '@/lib/error-reporter'
import { createQueryClient } from '@/lib/query-client'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

type Reports = { error: unknown; context?: Record<string, unknown> }[]

function makeWrapper(client: ReturnType<typeof createQueryClient>) {
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <IntlProvider locale="zh-CN" messages={zhCN}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </IntlProvider>
    )
  }
}

let reports: Reports

beforeEach(() => {
  vi.clearAllMocks()
  reports = []
  setErrorReporters([(error, context) => reports.push({ error, context })])
})

afterEach(() => setErrorReporters([]))

describe('query-client 错误处理', () => {
  it('查询抛出非 HTTP 错误时上报并给出本地化提示', async () => {
    const client = createQueryClient()
    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['non-http-query'],
          queryFn: async () => {
            throw new Error('boom')
          },
          retry: false,
        }),
      { wrapper: makeWrapper(client) },
    )

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(reports).toHaveLength(1)
    expect(reports[0].context).toMatchObject({ scope: 'query' })
    expect(toast.error).toHaveBeenCalledWith('请求失败')
  })

  it('HTTP 错误不重复 toast 与上报，由 axios 拦截器统一处理', async () => {
    const client = createQueryClient()
    const axiosError = new AxiosError('Internal Server Error')
    Object.assign(axiosError, { response: { status: 500 } })

    const { result } = renderHook(
      () =>
        useQuery({
          queryKey: ['http-query'],
          queryFn: async () => {
            throw axiosError
          },
          retry: false,
        }),
      { wrapper: makeWrapper(client) },
    )

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(toast.error).not.toHaveBeenCalled()
    expect(reports).toHaveLength(0)
  })

  it('mutation 抛出非 HTTP 错误时按 mutation scope 上报', async () => {
    const client = createQueryClient()
    const { result } = renderHook(
      () =>
        useMutation({
          mutationFn: async () => {
            throw new Error('boom')
          },
        }),
      { wrapper: makeWrapper(client) },
    )

    await act(async () => {
      await result.current.mutateAsync().catch(() => undefined)
    })

    expect(reports).toHaveLength(1)
    expect(reports[0].context).toMatchObject({ scope: 'mutation' })
    expect(toast.error).toHaveBeenCalledWith('请求失败')
  })
})
