import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'

import { IdleTimeoutGuard } from '@/components/auth/idle-timeout-guard'
import { ErrorBoundary } from '@/components/error-boundary'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { I18nProvider } from '@/i18n/provider'
import { queryClient } from '@/lib/query-client'
import { router } from '@/router'
import { AuthProvider } from '@/store/auth'
import { ThemeProvider } from '@/store/theme'

/**
 * 全局 Provider 顺序：
 * 数据层 → 国际化 → 主题 → 登录态 → 交互（Tooltip/Toaster） → 路由
 */
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ThemeProvider>
          <AuthProvider>
            <IdleTimeoutGuard />
            <TooltipProvider>
              <ErrorBoundary>
                <RouterProvider router={router} />
              </ErrorBoundary>
              <Toaster richColors position="top-center" />
            </TooltipProvider>
          </AuthProvider>
        </ThemeProvider>
      </I18nProvider>
    </QueryClientProvider>
  )
}

export default App
