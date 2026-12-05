import { describe, expect, it } from 'vitest'

import type { User } from '@/api/user'
import { matchMockRoute } from '../handlers'
import type { LoginResult, RefreshResult } from '@/types/auth'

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

  it('登录时同时下发刷新令牌', async () => {
    const matched = matchMockRoute('POST', '/auth/login')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/login',
      params: {},
      body: { email: 'admin@example.com', password: '123456' },
    })

    expect((response.data as LoginResult).refreshToken).toContain('mock-refresh.admin')
  })

  it('刷新令牌可轮换出新的访问令牌', async () => {
    const matched = matchMockRoute('POST', '/auth/refresh')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/refresh',
      params: {},
      body: { refreshToken: 'mock-refresh.editor.1' },
    })

    const result = response.data as RefreshResult
    expect(result.token).toContain('mock-token.editor')
    expect(result.refreshToken).toContain('mock-refresh.editor')
  })

  it('无效刷新令牌返回 HTTP 401', async () => {
    const matched = matchMockRoute('POST', '/auth/refresh')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/refresh',
      params: {},
      body: { refreshToken: 'invalid' },
    })

    expect(response.status).toBe(401)
  })

  it('过期访问令牌以 HTTP 401 返回，触发刷新链路', async () => {
    const matched = matchMockRoute('GET', '/auth/profile')
    const response = await matched!.route.handler({
      method: 'GET',
      path: '/auth/profile',
      params: {},
      authorization: 'Bearer mock-token.expired.1',
    })

    expect(response.status).toBe(401)
  })

  it('找回密码接口对任意邮箱返回成功，避免账号枚举', async () => {
    const matched = matchMockRoute('POST', '/auth/forgot-password')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/forgot-password',
      params: {},
      body: { email: 'unknown@example.com' },
    })

    expect(response.code).toBe(0)
    expect(response.data).toBeNull()
  })

  it('找回密码缺少邮箱时返回业务错误', async () => {
    const matched = matchMockRoute('POST', '/auth/forgot-password')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/forgot-password',
      params: {},
      body: {},
    })

    expect(response.code).toBe(40100)
  })

  it('发送验证码对合法渠道返回成功', async () => {
    const matched = matchMockRoute('POST', '/auth/send-code')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/send-code',
      params: {},
      body: { channel: 'email' },
      authorization: 'Bearer mock-token.admin.1',
    })

    expect(response.code).toBe(0)
  })

  it('发送验证码缺少登录态时返回 HTTP 401', async () => {
    const matched = matchMockRoute('POST', '/auth/send-code')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/send-code',
      params: {},
      body: { channel: 'sms' },
    })

    expect(response.status).toBe(401)
  })

  it('正确验证码可修改密码', async () => {
    const matched = matchMockRoute('POST', '/auth/change-password')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/change-password',
      params: {},
      body: { channel: 'email', code: '123456', newPassword: 'newpass123' },
      authorization: 'Bearer mock-token.admin.1',
    })

    expect(response.code).toBe(0)
  })

  it('错误验证码返回业务错误', async () => {
    const matched = matchMockRoute('POST', '/auth/change-password')
    const response = await matched!.route.handler({
      method: 'POST',
      path: '/auth/change-password',
      params: {},
      body: { channel: 'email', code: '000000', newPassword: 'newpass123' },
      authorization: 'Bearer mock-token.admin.1',
    })

    expect(response.code).toBe(40000)
  })

  it('未命中的请求返回 null（透传真实请求）', () => {
    expect(matchMockRoute('GET', '/unknown')).toBeNull()
  })
})
