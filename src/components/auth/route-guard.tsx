import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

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

  if (!allowed) return <Navigate to="/403" replace />
  return <>{children}</>
}
