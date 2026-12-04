import { describe, expect, it } from 'vitest'

import { canAccessRoute, filterAccessibleRoutes } from '@/lib/route-access'
import { PERMISSIONS } from '@/lib/permissions'
import type { AppRoute } from '@/router/types'

const routes: AppRoute[] = [
  { path: '/dashboard', permissions: [PERMISSIONS.dashboardView] },
  {
    title: 'menu.users',
    permissions: [PERMISSIONS.userView],
    routes: [
      { path: '/users', permissions: [PERMISSIONS.userView] },
      { path: '/users/:id', permissions: [PERMISSIONS.userView], hideInMenu: true },
    ],
  },
  {
    title: 'menu.system',
    roles: ['admin'],
    routes: [{ path: '/system' }],
  },
  { path: '/', redirect: '/dashboard' },
]

describe('canAccessRoute', () => {
  it('无限制的路由对所有人可见', () => {
    expect(canAccessRoute({}, { role: 'guest' })).toBe(true)
  })

  it('角色不匹配时拒绝', () => {
    expect(canAccessRoute({ roles: ['admin'] }, { role: 'editor' })).toBe(false)
    expect(canAccessRoute({ roles: ['admin', 'editor'] }, { role: 'editor' })).toBe(true)
  })

  it('权限码不满足时拒绝', () => {
    expect(canAccessRoute({ permissions: ['user:view'] }, { permissions: [] })).toBe(false)
    expect(canAccessRoute({ permissions: ['user:view'] }, { permissions: ['user:view'] })).toBe(
      true,
    )
  })
})

describe('filterAccessibleRoutes', () => {
  it('访客仅保留可访问路由与重定向项', () => {
    const result = filterAccessibleRoutes(routes, {
      role: 'guest',
      permissions: [PERMISSIONS.dashboardView],
    })

    expect(result.map((route) => route.path)).toEqual(['/dashboard', '/'])
    // 子节点全部不可见时，分组节点一并移除
    expect(result.some((route) => route.title === 'menu.users')).toBe(false)
  })

  it('编辑可见用户菜单但不可见管理员菜单', () => {
    const result = filterAccessibleRoutes(routes, {
      role: 'editor',
      permissions: [PERMISSIONS.dashboardView, PERMISSIONS.userView],
    })

    const userGroup = result.find((route) => route.title === 'menu.users')
    expect(userGroup?.routes).toHaveLength(2)
    expect(result.some((route) => route.title === 'menu.system')).toBe(false)
  })

  it('不直接修改原始配置', () => {
    const snapshot = JSON.stringify(routes)
    filterAccessibleRoutes(routes, { role: 'guest', permissions: [] })
    expect(JSON.stringify(routes)).toBe(snapshot)
  })
})
