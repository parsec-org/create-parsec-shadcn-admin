import type { components } from './api.generated'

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
  /** 租户 ID，多租户部署时由后端下发；单租户部署可缺省 */
  tenantId?: string
  /** 已绑定的手机号，用于短信验证码校验；未绑定时只能使用邮箱验证 */
  phone?: string
}

/** 登录响应：令牌字段由 OpenAPI 契约生成，user 放宽为本项目 AuthUser */
export interface LoginResult extends Omit<components['schemas']['LoginResult'], 'user'> {
  user: AuthUser
}

/** 刷新令牌响应（直接复用 OpenAPI 契约） */
export type RefreshResult = components['schemas']['RefreshResult']
