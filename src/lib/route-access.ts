import { hasPermission, hasRole } from '@/lib/permissions'
import type { AppRoute } from '@/types/route'

/** 鉴权上下文，来源为当前登录用户 */
export interface AccessContext {
  role?: string
  permissions?: readonly string[]
}

/** 单条路由是否可访问（roles 与 permissions 同时存在时为「且」关系） */
export function canAccessRoute(
  route: Pick<AppRoute, 'roles' | 'permissions'>,
  ctx: AccessContext,
): boolean {
  if (!hasRole(ctx.role, route.roles)) return false
  if (!hasPermission(ctx.permissions, route.permissions)) return false
  return true
}

/**
 * 递归过滤路由树，返回当前用户可见的部分（用于菜单渲染）。
 * - 分组节点在子节点全部被过滤后一并移除
 * - 重定向等无子节点的配置保持不变
 */
export function filterAccessibleRoutes(routes: AppRoute[], ctx: AccessContext): AppRoute[] {
  const result: AppRoute[] = []

  for (const route of routes) {
    if (!canAccessRoute(route, ctx)) continue

    if (route.routes) {
      const children = filterAccessibleRoutes(route.routes, ctx)
      if (children.length === 0) continue
      result.push({ ...route, routes: children })
      continue
    }

    result.push(route)
  }

  return result
}
