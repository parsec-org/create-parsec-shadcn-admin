import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { getProfile, login as loginRequest, logout as logoutRequest } from '@/api/auth'
import { recordAudit } from '@/lib/audit'
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearToken,
  getToken,
  setRefreshToken,
  setToken,
} from '@/lib/auth'
import { hasPermission as checkPermission, hasRole as checkRole, WILDCARD } from '@/lib/permissions'
import { queryClient } from '@/lib/query-client'
import { clearTenantId, setTenantId } from '@/lib/tenant'
import type { AuthUser, LoginParams } from '@/types/auth'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
  user: AuthUser | null
  status: AuthStatus
  isAuthenticated: boolean
  login: (params: LoginParams) => Promise<AuthUser>
  logout: () => Promise<void>
  hasPermission: (required?: string | readonly string[]) => boolean
  hasRole: (required?: string | readonly string[]) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * 是否忽略后端下发的 permissions、按全权限处理。
 * Apifox 等「只描述 schema」的在线 Mock 会给 role / permissions 生成随机值，
 * 导致所有带权限码的路由被拦截到 403；联调时可临时开启
 * VITE_API_GRANT_ALL_PERMISSIONS=true。
 * 生产构建一律忽略该开关（vite.config.ts 还会在构建期断言禁止开启），
 * 真实后端请务必关闭。
 */
const GRANT_ALL_PERMISSIONS =
  import.meta.env.DEV && import.meta.env.VITE_API_GRANT_ALL_PERMISSIONS === 'true'

/** 按开关归一化登录用户（权限放宽时下发通配符） */
function normalizeUser(user: AuthUser): AuthUser {
  return GRANT_ALL_PERMISSIONS ? { ...user, permissions: [WILDCARD] } : user
}

/** 审计事件中的操作人 */
function actorOf(user: AuthUser | null) {
  return user
    ? { id: user.id, name: user.name, role: user.role, tenantId: user.tenantId }
    : undefined
}

/**
 * 全局登录态：持有可能的用户信息 / 角色 / 权限码。
 * - 首次挂载若有本地 token，则拉取 profile 恢复会话
 * - 监听 401 事件，同步清理内存状态与查询缓存
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (getToken() ? 'loading' : 'anonymous'))

  useEffect(() => {
    if (!getToken()) return

    let cancelled = false
    getProfile()
      .then((profile) => {
        if (cancelled) return
        const normalized = normalizeUser(profile)
        setUser(normalized)
        setTenantId(normalized.tenantId)
        setStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        clearToken()
        clearTenantId()
        setUser(null)
        setStatus('anonymous')
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearTenantId()
      setUser(null)
      setStatus('anonymous')
      queryClient.clear()
    }
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (params: LoginParams) => {
    const result = await loginRequest(params)
    const normalized = normalizeUser(result.user)
    setToken(result.token)
    if (result.refreshToken) setRefreshToken(result.refreshToken)
    setUser(normalized)
    setTenantId(normalized.tenantId)
    setStatus('authenticated')
    // 切换账号时丢弃上一个账号的缓存数据
    queryClient.clear()
    recordAudit({
      type: 'login',
      action: 'auth.login',
      status: 'success',
      actor: actorOf(normalized),
    })
    return result.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // 服务端注销失败不阻塞本地清理
    } finally {
      recordAudit({
        type: 'logout',
        action: 'auth.logout',
        status: 'success',
        actor: actorOf(user),
      })
      clearToken()
      clearTenantId()
      setUser(null)
      setStatus('anonymous')
      queryClient.clear()
    }
  }, [user])

  const hasPermission = useCallback(
    (required?: string | readonly string[]) => checkPermission(user?.permissions, required),
    [user?.permissions],
  )

  const hasRole = useCallback(
    (required?: string | readonly string[]) => checkRole(user?.role, required),
    [user?.role],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      login,
      logout,
      hasPermission,
      hasRole,
    }),
    [user, status, login, logout, hasPermission, hasRole],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** 读取登录态与鉴权方法，必须在 AuthProvider 内使用 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth 必须在 AuthProvider 内使用')
  return context
}
