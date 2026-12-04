import { Navigate, useLocation } from 'react-router-dom'
import { Image as ImageIcon, Rocket } from 'lucide-react'
import { useIntl } from 'react-intl'

import { LoginForm } from '@/components/login-form'
import { PageLoading } from '@/components/page-loading'
import { useAuth } from '@/store/auth'

export default function LoginPage() {
  const intl = useIntl()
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
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* 左侧：品牌 + 登录表单 */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2 font-medium"
          >
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Rocket className="size-4" />
            </div>
            {intl.formatMessage({ id: 'sidebar.brand' })}
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>

      {/* 右侧：图片占位区 */}
      <div className="bg-muted relative hidden lg:block">
        <div className="absolute inset-0 flex items-center justify-center">
          <ImageIcon className="text-muted-foreground/50 size-16" />
        </div>
      </div>
    </div>
  )
}
