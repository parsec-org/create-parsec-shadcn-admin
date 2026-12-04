/**
 * 权限模型
 *
 * 采用「角色 + 权限码」双轨：角色用于粗粒度分组，权限码用于路由 / 按钮级鉴权。
 * 权限码约定为 `资源:动作`，例如 `user:delete`。
 * 后端返回 AuthUser.permissions 后，前端只做展示层拦截，真正的鉴权仍须由后端保证。
 */

/** 角色编码 */
export const ROLES = {
  admin: 'admin',
  editor: 'editor',
  guest: 'guest',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

/** 权限码 */
export const PERMISSIONS = {
  dashboardView: 'dashboard:view',
  analyticsView: 'analytics:view',
  userView: 'user:view',
  userCreate: 'user:create',
  userUpdate: 'user:update',
  userDelete: 'user:delete',
  settingsView: 'settings:view',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

/** 通配符：拥有该权限码即视为拥有全部权限 */
export const WILDCARD = '*'

/**
 * 内置角色 → 权限码映射。
 * 仅作为 mock / 演示数据来源，真实项目权限由后端下发，前端不应硬编码业务权限。
 */
export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  admin: [WILDCARD],
  editor: [
    PERMISSIONS.dashboardView,
    PERMISSIONS.analyticsView,
    PERMISSIONS.userView,
    PERMISSIONS.settingsView,
  ],
  guest: [PERMISSIONS.dashboardView, PERMISSIONS.settingsView],
}

/** 获取角色对应的权限码列表（未知角色返回空数组） */
export function getRolePermissions(role?: string): string[] {
  if (!role) return []
  return ROLE_PERMISSIONS[role as Role] ?? []
}

/** 判断权限码是否满足：required 为空表示不限制，多个权限码之间为「且」关系 */
export function hasPermission(
  granted: readonly string[] | undefined,
  required?: string | readonly string[],
): boolean {
  const need = normalize(required)
  if (need.length === 0) return true
  if (!granted || granted.length === 0) return false
  if (granted.includes(WILDCARD)) return true
  return need.every((permission) => granted.includes(permission))
}

/** 判断角色是否满足：required 为空表示不限制 */
export function hasRole(
  granted: string | undefined,
  required?: string | readonly string[],
): boolean {
  const need = normalize(required)
  if (need.length === 0) return true
  if (!granted) return false
  return need.includes(granted)
}

function normalize(value?: string | readonly string[]): string[] {
  if (!value) return []
  return typeof value === 'string' ? [value] : [...value]
}
