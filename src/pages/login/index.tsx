import { Navigate, useLocation } from 'react-router-dom'

import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/login-form'
import { PageLoading } from '@/components/page-loading'
import { useAuth } from '@/store/auth'

export default function LoginPage() {
  const location = useLocation()
  const { status } = useAuth()
  const from = (location.state as { from?: string } | null)?.from

  // 会话恢复中：避免已登录用户闪一下登录页
  if (status === 'loading') {
    return <PageLoading />
  }

  // 已登录用户访问登录页时，直接进入系统
  if (status === 'authenticated') {
    return <Navigate to={from ?? '/dashboard'} replace />
  }

  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  )
}
