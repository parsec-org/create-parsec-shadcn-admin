import type { ReactNode } from 'react'

import { useAuth } from '@/store/auth'

interface CanProps {
  /** 需要的权限码，多个为「且」关系 */
  permission?: string | readonly string[]
  /** 需要的角色，多个为「或」关系 */
  role?: string | readonly string[]
  /** 无权限时的占位内容 */
  fallback?: ReactNode
  children: ReactNode
}

/**
 * 按钮 / 区块级鉴权组件。
 *
 * @example
 * <Can permission={PERMISSIONS.userDelete}>
 *   <Button variant="destructive">删除</Button>
 * </Can>
 */
export function Can({ permission, role, fallback = null, children }: CanProps) {
  const { hasPermission, hasRole } = useAuth()
  const allowed = hasPermission(permission) && hasRole(role)
  return <>{allowed ? children : fallback}</>
}
