import type { User, UserInput } from '@/api/user'
import { getRolePermissions } from '@/lib/permissions'
import type { AuthUser, LoginResult, RefreshResult } from '@/types/auth'
import { createMockUser, findUser, listUsers, removeMockUser, updateMockUser } from './data/users'

/** Mock 业务码 */
export const MOCK_CODE = {
  success: 0,
  unauthorized: 40100,
  notFound: 40400,
  invalidCode: 40000,
} as const

/** 演示用固定验证码 */
export const MOCK_VERIFY_CODE = '123456'

export interface MockRequest {
  method: string
  path: string
  /** 查询参数 + 路径参数 */
  params: Record<string, unknown>
  body?: unknown
  authorization?: string
}

export interface MockResponse {
  code?: number
  message?: string
  data?: unknown
  /** HTTP 状态码，默认 200；>= 400 时由 adapter 抛出 AxiosError */
  status?: number
}

interface MockRoute {
  method: string
  pattern: string
  handler: (request: MockRequest) => MockResponse | Promise<MockResponse>
}

const ROLE_NAMES: Record<string, string> = {
  admin: '管理员',
  editor: '编辑',
  guest: '访客',
}

function resolveRole(email: string): string {
  const normalized = email.trim().toLowerCase()
  if (normalized.startsWith('guest')) return 'guest'
  if (normalized.startsWith('editor')) return 'editor'
  return 'admin'
}

function buildUser(role: string, email: string): AuthUser {
  return {
    id: `U-${role}`,
    name: ROLE_NAMES[role] ?? role,
    email,
    role,
    permissions: getRolePermissions(role),
    // 演示多租户上下文：真实后端应按登录账号下发
    tenantId: 'tenant-demo',
    // 演示短信验证渠道：真实后端应返回用户绑定的手机号
    phone: '13800138000',
    // 与云端 API 对齐：/auth/login 与 /auth/profile 均返回头像
    avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(email)}`,
  }
}

function parseTokenRole(authorization?: string): string | null {
  if (!authorization) return null
  // 形如：Bearer mock-token.editor.1700000000000
  const token = authorization.replace(/^Bearer\s+/i, '')
  const [, role] = token.split('.')
  return role ?? null
}

/** 刷新令牌形如：mock-refresh.admin.1700000000000 */
function parseRefreshToken(token?: string): string | null {
  if (!token) return null
  const [, role] = token.split('.')
  return role ?? null
}

const routes: MockRoute[] = [
  {
    method: 'POST',
    pattern: '/auth/login',
    handler: ({ body }) => {
      const { email = '', password = '' } = (body ?? {}) as { email?: string; password?: string }
      if (!email || password.length < 6) {
        return { code: MOCK_CODE.unauthorized, message: '邮箱或密码错误' }
      }
      const role = resolveRole(email)
      const result: LoginResult = {
        token: `mock-token.${role}.${Date.now()}`,
        refreshToken: `mock-refresh.${role}.${Date.now()}`,
        user: buildUser(role, email),
      }
      return { data: result }
    },
  },
  {
    method: 'POST',
    pattern: '/auth/forgot-password',
    handler: ({ body }) => {
      const { email = '' } = (body ?? {}) as { email?: string }
      if (!email) {
        return { code: MOCK_CODE.unauthorized, message: '邮箱不能为空' }
      }
      // 防枚举：无论邮箱是否注册都返回成功，不泄漏账号是否存在
      return { code: MOCK_CODE.success, data: null }
    },
  },
  {
    method: 'POST',
    pattern: '/auth/refresh',
    handler: ({ body }) => {
      const { refreshToken } = (body ?? {}) as { refreshToken?: string }
      const role = parseRefreshToken(refreshToken)
      if (!role) {
        return { status: 401, code: MOCK_CODE.unauthorized, message: '刷新令牌无效' }
      }
      // 轮换：返回新访问令牌与新刷新令牌
      const result: RefreshResult = {
        token: `mock-token.${role}.${Date.now()}`,
        refreshToken: `mock-refresh.${role}.${Date.now()}`,
      }
      return { data: result }
    },
  },
  {
    method: 'POST',
    pattern: '/auth/send-code',
    handler: ({ body, authorization }) => {
      if (!parseTokenRole(authorization)) {
        return { status: 401, code: MOCK_CODE.unauthorized, message: '登录已过期，请重新登录' }
      }
      const { channel } = (body ?? {}) as { channel?: string }
      if (channel !== 'email' && channel !== 'sms') {
        return { code: MOCK_CODE.invalidCode, message: '不支持的验证方式' }
      }
      // 演示环境不真正发送短信 / 邮件，页面提示固定验证码
      return { code: MOCK_CODE.success, data: null }
    },
  },
  {
    method: 'POST',
    pattern: '/auth/change-password',
    handler: ({ body, authorization }) => {
      if (!parseTokenRole(authorization)) {
        return { status: 401, code: MOCK_CODE.unauthorized, message: '登录已过期，请重新登录' }
      }
      const { code, newPassword } = (body ?? {}) as { code?: string; newPassword?: string }
      if (code !== MOCK_VERIFY_CODE) {
        return { code: MOCK_CODE.invalidCode, message: '验证码错误或已过期' }
      }
      if (!newPassword || newPassword.length < 6) {
        return { code: MOCK_CODE.invalidCode, message: '密码至少 6 位' }
      }
      // 真实后端应更新密码并使旧会话失效，此处仅返回成功
      return { code: MOCK_CODE.success, data: null }
    },
  },
  {
    method: 'GET',
    pattern: '/auth/profile',
    handler: ({ authorization }) => {
      const role = parseTokenRole(authorization)
      if (!role || role === 'expired') {
        // 用真实 HTTP 401 触发 axios 的刷新重放链路（业务码 40100 不会触发）
        return {
          status: 401,
          code: MOCK_CODE.unauthorized,
          message: '登录已过期，请重新登录',
        }
      }
      return { data: buildUser(role, `${role}@example.com`) }
    },
  },
  {
    method: 'POST',
    pattern: '/auth/logout',
    handler: () => ({ data: null }),
  },
  {
    method: 'GET',
    pattern: '/users',
    handler: ({ params }) => ({
      data: listUsers({
        page: Number(params.page ?? 1),
        pageSize: Number(params.pageSize ?? 10),
        keyword: String(params.keyword ?? ''),
        status: String(params.status ?? ''),
        role: String(params.role ?? ''),
      }),
    }),
  },
  {
    method: 'GET',
    pattern: '/users/:id',
    handler: ({ params }) => {
      const user = findUser(String(params.id))
      return user ? { data: user } : { code: MOCK_CODE.notFound, message: '用户不存在' }
    },
  },
  {
    method: 'POST',
    pattern: '/users',
    handler: ({ body }) => ({ data: createMockUser(body as UserInput) }),
  },
  {
    method: 'PUT',
    pattern: '/users/:id',
    handler: ({ params, body }) => {
      const updated = updateMockUser(String(params.id), body as Partial<User>)
      return updated ? { data: updated } : { code: MOCK_CODE.notFound, message: '用户不存在' }
    },
  },
  {
    method: 'DELETE',
    pattern: '/users/:id',
    handler: ({ params }) => {
      const removed = removeMockUser(String(params.id))
      return removed ? { data: null } : { code: MOCK_CODE.notFound, message: '用户不存在' }
    },
  },
]

/** 简易路径匹配，支持 `:param` 占位符 */
function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const patternSegments = pattern.split('/').filter(Boolean)
  const pathSegments = pathname.split('/').filter(Boolean)
  if (patternSegments.length !== pathSegments.length) return null

  const params: Record<string, string> = {}
  for (let i = 0; i < patternSegments.length; i++) {
    const patternSegment = patternSegments[i]
    const pathSegment = pathSegments[i]
    if (patternSegment.startsWith(':')) {
      params[patternSegment.slice(1)] = decodeURIComponent(pathSegment)
      continue
    }
    if (patternSegment !== pathSegment) return null
  }
  return params
}

export interface MatchedMockRoute {
  route: MockRoute
  params: Record<string, string>
}

/** 查找匹配的 mock 路由，未命中返回 null（交由真实网络请求处理） */
export function matchMockRoute(method: string, pathname: string): MatchedMockRoute | null {
  for (const route of routes) {
    if (route.method !== method) continue
    const params = matchPath(route.pattern, pathname)
    if (params) return { route, params }
  }
  return null
}
