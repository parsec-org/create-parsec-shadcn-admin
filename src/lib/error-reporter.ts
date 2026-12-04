/**
 * 统一错误上报入口。
 *
 * 默认仅输出到控制台；接入 Sentry / 阿里云 ARMS 等平台时，
 * 在 `main.tsx` 中调用 `addErrorReporter` 注册自定义 reporter 即可，
 * 业务代码与 ErrorBoundary 无需改动。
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
