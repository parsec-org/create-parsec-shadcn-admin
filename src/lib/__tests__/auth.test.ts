import { beforeEach, describe, expect, it } from 'vitest'

import {
  clearToken,
  getRefreshToken,
  getToken,
  isAuthenticated,
  setRefreshToken,
  setToken,
} from '@/lib/auth'

describe('双令牌存储', () => {
  beforeEach(() => clearToken())

  it('访问令牌与刷新令牌独立存取', () => {
    setToken('access-1')
    setRefreshToken('refresh-1')

    expect(getToken()).toBe('access-1')
    expect(getRefreshToken()).toBe('refresh-1')
  })

  it('仅存在刷新令牌时仍视为已登录（可用于会话恢复）', () => {
    setRefreshToken('refresh-2')

    expect(getToken()).toBeUndefined()
    expect(isAuthenticated()).toBe(true)
  })

  it('清除登录态时同时删除两个令牌', () => {
    setToken('access-3')
    setRefreshToken('refresh-3')
    clearToken()

    expect(getToken()).toBeUndefined()
    expect(getRefreshToken()).toBeUndefined()
    expect(isAuthenticated()).toBe(false)
  })
})
