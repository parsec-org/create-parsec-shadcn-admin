import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'nprogress/nprogress.css'
import './index.css'

import { reportError } from '@/lib/error-reporter'
import { setupErrorMonitoring } from '@/lib/monitoring'
import App from './App.tsx'

// 全局兜底：未捕获异常 / 未处理的 Promise 拒绝统一上报
window.addEventListener('error', (event) => {
  reportError(event.error ?? event.message, { scope: 'global', source: 'error' })
})
window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason, { scope: 'global', source: 'unhandledrejection' })
})

async function bootstrap() {
  // 生产环境注册远端错误上报（未配置 VITE_ERROR_REPORT_URL 时自动跳过）
  setupErrorMonitoring()

  // 是否启用 Mock：显式配置优先，未配置时开发环境默认开启。
  // 这里的判断必须是静态可分析的常量表达式，生产构建时才能把 mock chunk 摇树掉。
  const enableMock =
    import.meta.env.VITE_ENABLE_MOCK === 'true' ||
    (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCK !== 'false')

  // 必须在首个请求发出前启用 mock adapter
  if (enableMock) {
    const { enableMocking } = await import('../mocks')
    await enableMocking()
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
