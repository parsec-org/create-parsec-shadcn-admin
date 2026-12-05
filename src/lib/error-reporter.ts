/**
 * 统一错误上报入口。
 *
 * 默认仅输出到控制台；接入 Sentry / 阿里云 ARMS 等平台时，
 * 在 `main.tsx` 中调用 `addErrorReporter` 注册自定义 reporter 即可，
 * 业务代码与 ErrorBoundary 无需改动。
 *
 * 本模块只负责上报，不负责 UI 提示：HTTP 错误的 toast 由 axios 拦截器统一处理，
 * 非 HTTP 错误的提示由 query-client 处理，避免同一错误重复弹出。
 */
export type ErrorContext = Record<string, unknown>

export type ErrorReporter = (error: unknown, context?: ErrorContext) => void

function consoleReporter(error: unknown, context?: ErrorContext) {
  if (import.meta.env.PROD) return
  console.error('[error]', error, context ?? '')
}

let reporters: ErrorReporter[] = [consoleReporter]

/** 追加一个上报器（保留默认控制台输出） */
export function addErrorReporter(reporter: ErrorReporter) {
  reporters = [...reporters, reporter]
}

/** 覆盖全部上报器（测试或自定义初始化时使用） */
export function setErrorReporters(list: ErrorReporter[]) {
  reporters = [...list]
}

/** 上报错误，单个 reporter 异常不会影响其它 reporter */
export function reportError(error: unknown, context?: ErrorContext) {
  for (const reporter of reporters) {
    try {
      reporter(error, context)
    } catch {
      // 上报失败时静默，避免二次异常
    }
  }
}

/** 提取可读的错误信息 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  return String(error)
}

/** 上报服务端 / 查询执行错误（不含 UI 提示） */
export function handleServerError(error: unknown, context?: ErrorContext) {
  reportError(error, { scope: 'server', ...context })
}
