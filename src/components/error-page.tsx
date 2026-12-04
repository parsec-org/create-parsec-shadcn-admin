import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'

interface ErrorPageProps {
  /** 状态码，如 404 */
  code: string
  /** 标题 i18n key */
  titleId: string
  /** 说明文案 i18n key */
  descriptionId: string
  /** 自定义操作区，默认展示「返回上一页 / 返回首页」 */
  actions?: ReactNode
}

/**
 * 错误页通用骨架：大号状态码 + 标题 + 说明 + 操作按钮。
 * 用于 401 / 403 / 404 / 500 / 503 等独立错误页。
 */
export function ErrorPage({ code, titleId, descriptionId, actions }: ErrorPageProps) {
  const intl = useIntl()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[60svh] flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <p className="text-7xl font-bold tracking-tight md:text-8xl">{code}</p>
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-lg font-medium">{intl.formatMessage({ id: titleId })}</h1>
        <p className="text-muted-foreground text-sm text-balance md:text-base">
          {intl.formatMessage({ id: descriptionId })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {actions ?? (
          <>
            <Button variant="outline" onClick={() => navigate(-1)}>
              {intl.formatMessage({ id: 'common.backPrev' })}
            </Button>
            <Button onClick={() => navigate('/dashboard')}>
              {intl.formatMessage({ id: 'common.backHome' })}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
