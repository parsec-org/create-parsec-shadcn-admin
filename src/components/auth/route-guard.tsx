import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import { recordAudit } from '@/lib/audit'
import { canAccessRoute } from '@/lib/route-access'
import { useAuth } from '@/store/auth'
import type { AppRoute } from '@/router/types'

/**
 * 路由级鉴权：读取路由配置中的 roles / permissions，无权限时跳转 403。
 * 仅做展示层拦截，接口鉴权仍由后端保证。
 */
export function RouteGuard({ route, children }: { route: AppRoute; children: ReactNode }) {
  const { user } = useAuth()

  const allowed = canAccessRoute(route, {
    role: user?.role,
    permissions: user?.permissions,
  })

  if (!allowed) {
    recordAudit({
      type: 'permission-denied',
      action: 'route.access',
      status: 'failure',
      target: route.path,
      actor: user
        ? { id: user.id, name: user.name, role: user.role, tenantId: user.tenantId }
        : undefined,
      metadata: { roles: route.roles, permissions: route.permissions },
    })
    return <Navigate to="/forbidden" replace />
  }
  return <>{children}</>
}
