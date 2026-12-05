/** 登录请求参数 */
export interface LoginParams {
  email: string
  password: string
}

/** 当前登录用户（由后端 /auth/profile 与 /auth/login 的 user 字段返回） */
export interface AuthUser {
  id: string
  name: string
  email: string
  /** 角色编码，见 lib/permissions 的 ROLES；展示时需带 defaultMessage 兜底 */
  role: string
  /** 权限码集合，支持通配符 "*" */
  permissions: string[]
  /** 头像地址 */
  avatar?: string
}

/** 登录响应 */
export interface LoginResult {
  token: string
  /** 刷新令牌；后端暂未下发时可缺省，缺省时 401 直接登出 */
  refreshToken?: string
  user: AuthUser
}

/** 刷新令牌响应 */
export interface RefreshResult {
  token: string
  /** 服务端支持轮换时返回新的刷新令牌 */
  refreshToken?: string
}
