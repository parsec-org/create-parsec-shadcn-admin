import { useEffect } from 'react'
import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router-dom'
import { useIntl } from 'react-intl'
import { AlertTriangle } from 'lucide-react'

import { getErrorMessage, reportError } from '@/lib/error-reporter'
import { Button } from '@/components/ui/button'

/**
 * 路由级错误兜底（对应 router 的 errorElement）。
 * 覆盖 loader / action / 渲染阶段抛出的异常。
 */
export function RouteError() {
  const error = useRouteError()
  const intl = useIntl()
  const navigate = useNavigate()

  useEffect(() => {
    reportError(error, { scope: 'route' })
  }, [error])

  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-full">
        <AlertTriangle className="size-6" />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">
          {notFound
            ? intl.formatMessage({ id: 'error.notFound' })
            : intl.formatMessage({ id: 'error.boundaryTitle' })}
        </h1>
        <p className="text-muted-foreground max-w-md text-sm">
          {notFound
            ? intl.formatMessage({ id: 'error.notFoundDescription' })
            : getErrorMessage(error) || intl.formatMessage({ id: 'error.boundaryDescription' })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => window.location.reload()}>
          {intl.formatMessage({ id: 'error.retry' })}
        </Button>
        <Button onClick={() => navigate('/dashboard', { replace: true })}>
          {intl.formatMessage({ id: 'common.backHome' })}
        </Button>
      </div>
    </div>
  )
}
