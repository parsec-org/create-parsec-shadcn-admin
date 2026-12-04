import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'

import { getProfile, login as loginRequest } from '@/api/auth'
import { AUTH_UNAUTHORIZED_EVENT, clearToken } from '@/lib/auth'
import { cookie } from '@/lib/cookie'
import { queryClient } from '@/lib/query-client'
import { AuthProvider, useAuth } from '@/store/auth'
import type { AuthUser } from '@/types/auth'

vi.mock('@/api/auth', () => ({
  getProfile: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}))

const mockedGetProfile = vi.mocked(getProfile)
const mockedLogin = vi.mocked(loginRequest)

const adminUser: AuthUser = {
  id: 'U-admin',
  name: '管理员',
  email: 'admin@example.com',
  role: 'admin',
  permissions: ['*'],
}

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

function renderAuth() {
  return renderHook(() => useAuth(), { wrapper })
}

beforeEach(() => {
  vi.clearAllMocks()
  queryClient.clear()
  clearToken()
})

describe('AuthProvider', () => {
  it('无本地 token 时直接进入匿名态', () => {
    const { result } = renderAuth()
    expect(result.current.status).toBe('anonymous')
    expect(result.current.isAuthenticated).toBe(false)
    expect(mockedGetProfile).not.toHaveBeenCalled()
  })

  it('有本地 token 时拉取 profile 恢复会话', async () => {
    cookie.set('token', 'token-1')
    mockedGetProfile.mockResolvedValue(adminUser)

    const { result } = renderAuth()

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('authenticated'))
    expect(result.current.user?.name).toBe('管理员')
    expect(result.current.hasPermission('user:delete')).toBe(true)
  })

  it('profile 拉取失败时清理登录态', async () => {
    cookie.set('token', 'expired-token')
    mockedGetProfile.mockRejectedValue(new Error('401'))

    const { result } = renderAuth()

    await waitFor(() => expect(result.current.status).toBe('anonymous'))
    expect(cookie.get('token')).toBeUndefined()
  })

  it('登录成功后写入 token 与用户信息', async () => {
    mockedLogin.mockResolvedValue({ token: 'token-2', user: adminUser })
    const { result } = renderAuth()

    await act(async () => {
      await result.current.login({ email: 'admin@example.com', password: '123456' })
    })

    expect(result.current.status).toBe('authenticated')
    expect(result.current.user?.email).toBe('admin@example.com')
    expect(cookie.get('token')).toBe('token-2')
  })

  it('收到 401 事件后同步清理内存状态', async () => {
    cookie.set('token', 'token-3')
    mockedGetProfile.mockResolvedValue(adminUser)
    const { result } = renderAuth()

    await waitFor(() => expect(result.current.status).toBe('authenticated'))

    act(() => {
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
    })

    expect(result.current.status).toBe('anonymous')
    expect(result.current.user).toBeNull()
  })
})
