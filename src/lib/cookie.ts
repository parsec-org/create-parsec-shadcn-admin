/** Cookie 配置项 */
export interface CookieOptions {
  /** 生效路径，默认 "/" */
  path?: string
  /** 生效域名 */
  domain?: string
  /** 过期时间（秒） */
  maxAge?: number
  /** 过期时间（Date） */
  expires?: Date
  /** 是否仅通过 HTTPS 传输 */
  secure?: boolean
  /** 跨站策略 */
  sameSite?: 'strict' | 'lax' | 'none'
}

const PREFIX = import.meta.env.VITE_APP_STORAGE_PREFIX ?? ''

/** 默认配置：7 天有效、根路径、Lax */
const DEFAULT_OPTIONS: CookieOptions = {
  path: '/',
  maxAge: 7 * 24 * 60 * 60,
  sameSite: 'lax',
}

/** 统一添加 key 前缀，避免与其他应用冲突 */
function prefixKey(key: string) {
  return PREFIX ? `${PREFIX}-${key}` : key
}

/** 写入原始 Cookie 字符串 */
function writeCookie(name: string, value: string, options: CookieOptions) {
  let str = `${name}=${encodeURIComponent(value)}`
  if (options.path) str += `; path=${options.path}`
  if (options.domain) str += `; domain=${options.domain}`
  if (options.maxAge != null) str += `; max-age=${options.maxAge}`
  if (options.expires) str += `; expires=${options.expires.toUTCString()}`
  if (options.secure) str += '; secure'
  if (options.sameSite) str += `; samesite=${options.sameSite}`
  document.cookie = str
}

/**
 * Cookie 管理器
 *
 * @example
 * cookie.set('token', 'abc', { maxAge: 3600 })
 * cookie.get('token') // 'abc'
 * cookie.del('token')
 * cookie.clean()
 */
export const cookie = {
  /** 设置 Cookie */
  set(key: string, value: string, options: CookieOptions = {}): void {
    writeCookie(prefixKey(key), value, { ...DEFAULT_OPTIONS, ...options })
  },

  /** 读取 Cookie，不存在时返回 undefined */
  get(key: string): string | undefined {
    const name = prefixKey(key)
    const item = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
    if (!item) return undefined
    const raw = item.slice(name.length + 1)
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  },

  /** 删除指定 Cookie（path / domain / secure 等属性需与写入时一致） */
  del(key: string, options: CookieOptions = {}): void {
    writeCookie(prefixKey(key), '', {
      ...DEFAULT_OPTIONS,
      ...options,
      // 删除语义不可被调用方覆盖，否则 Cookie 会被写成空值而不是被清除
      maxAge: 0,
      expires: new Date(0),
    })
  },

  /** 清空所有 Cookie */
  clean(): void {
    document.cookie.split('; ').forEach((item) => {
      const name = item.split('=')[0]
      if (name) {
        writeCookie(name, '', { path: '/', maxAge: 0, expires: new Date(0) })
      }
    })
  },
}

export default cookie
