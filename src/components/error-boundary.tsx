import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useIntl } from 'react-intl'

import { reportError } from '@/lib/error-reporter'
import { Button } from '@/components/ui/button'

interface ErrorBoundaryProps {
  children: ReactNode
  /** 自定义兜底 UI，可拿到错误对象与重置方法 */
  fallback?: (error: unknown, reset: () => void) => ReactNode
  /** 变更该值时自动重置错误状态（如路由切换） */
  resetKey?: unknown
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * 渲染异常兜底：子组件树抛出异常时展示降级 UI，并上报错误。
 * 路由级错误由 router 的 errorElement 处理，此处覆盖 Provider / 全局场景。
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError(error, { scope: 'react', componentStack: info.componentStack })
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.reset()
    }
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    if (this.props.fallback) return this.props.fallback(error, this.reset)
    return <DefaultErrorFallback error={error} onReset={this.reset} />
  }
}

function DefaultErrorFallback({ error, onReset }: { error: Error; onReset: () => void }) {
  const intl = useIntl()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-full">
        <AlertTriangle className="size-6" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">
          {intl.formatMessage({ id: 'error.boundaryTitle' })}
        </h1>
        <p className="text-muted-foreground max-w-md text-sm">
          {intl.formatMessage({ id: 'error.boundaryDescription' })}
        </p>
        {import.meta.env.DEV && (
          <pre className="bg-muted text-muted-foreground mt-2 max-w-xl overflow-auto rounded-md p-3 text-left text-xs">
            {error.message}
          </pre>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={onReset}>
          <RotateCcw />
          {intl.formatMessage({ id: 'error.retry' })}
        </Button>
        <Button variant="outline" onClick={() => window.location.assign('/')}>
          {intl.formatMessage({ id: 'common.backHome' })}
        </Button>
      </div>
    </div>
  )
}
