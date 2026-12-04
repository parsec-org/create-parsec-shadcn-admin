import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { getProfile, login as loginRequest, logout as logoutRequest } from '@/api/auth'
import { AUTH_UNAUTHORIZED_EVENT, clearToken, getToken, setToken } from '@/lib/auth'
import { hasPermission as checkPermission, hasRole as checkRole } from '@/lib/permissions'
import { queryClient } from '@/lib/query-client'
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
        setUser(profile)
        setStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        clearToken()
        setUser(null)
        setStatus('anonymous')
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setStatus('anonymous')
      queryClient.clear()
    }
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (params: LoginParams) => {
    const result = await loginRequest(params)
    setToken(result.token)
    setUser(result.user)
    setStatus('authenticated')
    // 切换账号时丢弃上一个账号的缓存数据
    queryClient.clear()
    return result.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // 服务端注销失败不阻塞本地清理
    } finally {
      clearToken()
      setUser(null)
      setStatus('anonymous')
      queryClient.clear()
    }
  }, [])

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
