import { addErrorReporter } from '@/lib/error-reporter'

const REPORT_URL = import.meta.env.VITE_ERROR_REPORT_URL

/**
 * 生产环境错误上报（零依赖实现）。
 *
 * 配置 `VITE_ERROR_REPORT_URL` 后，生产构建会把异常以 JSON 形式
 * 通过 `sendBeacon`（不可用时降级 fetch keepalive）投递到自建收集端点。
 *
 * 若团队使用 Sentry / ARMS，可移除本文件并在 main.tsx 中改用：
 *   addErrorReporter((error, context) => Sentry.captureException(error, { extra: context }))
 */
export function setupErrorMonitoring() {
  if (!import.meta.env.PROD || !REPORT_URL) return

  addErrorReporter((error, context) => {
    const payload = JSON.stringify({
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      context,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    })

    if (typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon(REPORT_URL, new Blob([payload], { type: 'application/json' }))
      return
    }

    void fetch(REPORT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    })
  })
}
