import { beforeEach, describe, expect, it } from 'vitest'

import { cookie } from '@/lib/cookie'

beforeEach(() => {
  cookie.clean()
})

describe('cookie', () => {
  it('写入后可以读取', () => {
    cookie.set('token', 'abc-123')
    expect(cookie.get('token')).toBe('abc-123')
  })

  it('删除后返回 undefined', () => {
    cookie.set('token', 'abc-123')
    cookie.del('token')
    expect(cookie.get('token')).toBeUndefined()
  })

  it('对特殊字符进行编码 / 解码', () => {
    cookie.set('display-name', '中文 值')
    expect(cookie.get('display-name')).toBe('中文 值')
  })

  it('clean 清空全部 Cookie', () => {
    cookie.set('a', '1')
    cookie.set('b', '2')
    cookie.clean()
    expect(cookie.get('a')).toBeUndefined()
    expect(cookie.get('b')).toBeUndefined()
  })
})
