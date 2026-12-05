import { beforeEach, describe, expect, it } from 'vitest'

import { mockAdapter } from '../../../mocks/adapter'
import service, { type ApiResponse } from '@/lib/axios'
import { clearToken, getToken, getRefreshToken, setRefreshToken, setToken } from '@/lib/auth'
import type { AuthUser } from '@/types/auth'

describe('401 自动刷新与请求重放', () => {
  beforeEach(() => {
    clearToken()
    service.defaults.adapter = mockAdapter
  })

  it('访问令牌过期时用刷新令牌续期，并重放原请求', async () => {
    setToken('mock-token.expired.1')
    setRefreshToken('mock-refresh.admin.1')

    const response = await service.get<ApiResponse<AuthUser>>('/auth/profile')

    expect(response.status).toBe(200)
    expect(response.data.data.role).toBe('admin')
    expect(getToken()).toContain('mock-token.admin')
    expect(getRefreshToken()).toContain('mock-refresh.admin')
  })

  it('刷新令牌失效时拒绝请求并清理凭证', async () => {
    setToken('mock-token.expired.1')
    setRefreshToken('invalid')

    await expect(service.get('/auth/profile')).rejects.toBeTruthy()
    expect(getToken()).toBeUndefined()
    expect(getRefreshToken()).toBeUndefined()
  })
})
