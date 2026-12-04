import { describe, expect, it } from 'vitest'

import type { User } from '@/api/user'
import { matchMockRoute } from '../handlers'
import type { LoginResult } from '@/types/auth'

describe('mock handlers', () => {
  it('解析路径参数并返回用户详情', async () => {
    const matched = matchMockRoute('GET', '/users/U001')
    expect(matched?.params.id).toBe('U001')

    const response = await matched!.route.handler({
      method: 'GET',
      path: '/users/U001',
      params: matched!.params,
    })

    expect((response.data as User).id).toBe('U001')
  })

  it('用户不存在时返回业务错误码', async () => {
    const matched = matchMockRoute('GET', '/users/NOT-EXIST')
    const response = await matched!.route.handler({
      method: 'GET',
      path: '/users/NOT-EXIST',
      params: matched!.params,
    })

    expect(response.code).toBe(40400)
    expect(response.data).toBeUndefined()
  })

  it('登录时按邮箱前缀分配角色与权限', async () => {
    const matched = matchMockRoute('POST', '/auth/login')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/login',
      params: {},
      body: { email: 'guest@example.com', password: '123456' },
    })

    const result = response.data as LoginResult
    expect(result.token).toContain('guest')
    expect(result.user.role).toBe('guest')
    expect(result.user.permissions).toContain('dashboard:view')
    expect(result.user.permissions).not.toContain('user:delete')
  })

  it('密码长度不足时登录失败', async () => {
    const matched = matchMockRoute('POST', '/auth/login')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/login',
      params: {},
      body: { email: 'admin@example.com', password: '123' },
    })

    expect(response.code).toBe(40100)
  })

  it('未命中的请求返回 null（透传真实请求）', () => {
    expect(matchMockRoute('GET', '/unknown')).toBeNull()
  })
})
