import { describe, expect, it } from 'vitest'

import { PERMISSIONS, getRolePermissions, hasPermission, hasRole } from '@/lib/permissions'

describe('hasPermission', () => {
  it('未声明权限要求时一律放行', () => {
    expect(hasPermission(undefined)).toBe(true)
    expect(hasPermission([], [])).toBe(true)
  })

  it('通配符视为拥有全部权限', () => {
    expect(hasPermission(['*'], PERMISSIONS.userDelete)).toBe(true)
  })

  it('多个权限码之间为「且」关系', () => {
    expect(
      hasPermission([PERMISSIONS.userView], [PERMISSIONS.userView, PERMISSIONS.userDelete]),
    ).toBe(false)
    expect(
      hasPermission(
        [PERMISSIONS.userView, PERMISSIONS.userDelete],
        [PERMISSIONS.userView, PERMISSIONS.userDelete],
      ),
    ).toBe(true)
  })

  it('缺少对应权限码时拒绝', () => {
    expect(hasPermission(undefined, PERMISSIONS.userView)).toBe(false)
    expect(hasPermission([PERMISSIONS.dashboardView], PERMISSIONS.userView)).toBe(false)
  })
})

describe('hasRole', () => {
  it('未声明角色要求时放行', () => {
    expect(hasRole(undefined)).toBe(true)
    expect(hasRole('guest', [])).toBe(true)
  })

  it('角色匹配（多个角色为「或」关系）', () => {
    expect(hasRole('editor', ['admin', 'editor'])).toBe(true)
    expect(hasRole('guest', ['admin', 'editor'])).toBe(false)
    expect(hasRole(undefined, 'admin')).toBe(false)
  })
})

describe('getRolePermissions', () => {
  it('管理员拥有通配符权限', () => {
    expect(getRolePermissions('admin')).toEqual(['*'])
  })

  it('编辑拥有用户查看权限但没有删除权限', () => {
    const permissions = getRolePermissions('editor')
    expect(permissions).toContain(PERMISSIONS.userView)
    expect(permissions).not.toContain(PERMISSIONS.userDelete)
  })

  it('未知角色返回空数组', () => {
    expect(getRolePermissions('unknown')).toEqual([])
    expect(getRolePermissions()).toEqual([])
  })
})
