/** 登录请求参数 */
export interface LoginParams {
  email: string
  password: string
}

/** 当前登录用户（由后端 /auth/profile 返回） */
export interface AuthUser {
  id: string
  name: string
  email: string
  /** 角色编码，见 lib/permissions 的 ROLES */
  role: string
  /** 权限码集合，支持通配符 "*" */
  permissions: string[]
  avatar?: string
}

/** 登录响应 */
export interface LoginResult {
  token: string
  user: AuthUser
}
