import { fireEvent, render, screen } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ErrorBoundary } from '@/components/error-boundary'
import zhCN from '@/i18n/locales/zh-CN'
import { setErrorReporters } from '@/lib/error-reporter'

function Boom(): ReactNode {
  throw new Error('boom')
}

afterEach(() => {
  setErrorReporters([])
})

describe('ErrorBoundary', () => {
  it('子组件抛错时展示兜底 UI 并上报错误', () => {
    const reporter = vi.fn()
    setErrorReporters([reporter])
    vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <IntlProvider locale="zh-CN" messages={zhCN}>
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      </IntlProvider>,
    )

    expect(screen.getByText('页面出错了')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument()
    expect(reporter).toHaveBeenCalledTimes(1)
    expect(reporter.mock.calls[0][0]).toBeInstanceOf(Error)
  })

  it('点击重试后重置错误状态', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let shouldThrow = true

    function Flaky() {
      if (shouldThrow) throw new Error('flaky')
      return <div>恢复正常</div>
    }

    const { getByRole } = render(
      <IntlProvider locale="zh-CN" messages={zhCN}>
        <ErrorBoundary>
          <Flaky />
        </ErrorBoundary>
      </IntlProvider>,
    )

    shouldThrow = false
    fireEvent.click(getByRole('button', { name: '重试' }))

    expect(screen.getByText('恢复正常')).toBeInTheDocument()
  })
})
