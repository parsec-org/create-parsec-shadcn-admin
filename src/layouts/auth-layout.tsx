import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { AppSidebar } from '@/components/layout/app-sidebar'
import { PageLoading } from '@/components/page-loading'
import { SiteHeader } from '@/components/layout/site-header'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { useAuth } from '@/store/auth'

/**
 * 认证布局：其下所有页面均需登录授权。
 * - 会话恢复中展示加载态，避免误跳登录页
 * - 未登录访问时重定向到登录页，并携带来源地址，登录后可回跳
 */
export default function AuthLayout() {
  const location = useLocation()
  const { status } = useAuth()

  if (status === 'loading') {
    return <PageLoading />
  }

  if (status !== 'authenticated') {
    const from = location.pathname + location.search
    return <Navigate to="/login" replace state={{ from }} />
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
