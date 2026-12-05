import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IntlProvider } from 'react-intl'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { requestPasswordReset } from '@/api/auth'
import zhCN from '@/i18n/locales/zh-CN'
import ForgotPasswordPage from '@/pages/forgot-password'

vi.mock('@/api/auth', () => ({
  requestPasswordReset: vi.fn(),
}))

const mockedRequest = vi.mocked(requestPasswordReset)

function renderPage() {
  return render(
    <IntlProvider locale="zh-CN" messages={zhCN}>
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    </IntlProvider>,
  )
}

beforeEach(() => vi.clearAllMocks())

describe('ForgotPasswordPage', () => {
  it('渲染标题与邮箱表单', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: '重置密码' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('m@example.com')).toBeInTheDocument()
  })

  it('邮箱为空时显示校验提示且不提交', async () => {
    const events = userEvent.setup()
    renderPage()

    await events.click(screen.getByRole('button', { name: '发送重置链接' }))

    expect(await screen.findByText('请输入邮箱')).toBeInTheDocument()
    expect(mockedRequest).not.toHaveBeenCalled()
  })

  it('提交合法邮箱后显示成功状态', async () => {
    mockedRequest.mockResolvedValue(undefined)
    const events = userEvent.setup()
    renderPage()

    await events.type(screen.getByPlaceholderText('m@example.com'), 'user@example.com')
    await events.click(screen.getByRole('button', { name: '发送重置链接' }))

    await waitFor(() => expect(mockedRequest).toHaveBeenCalledWith('user@example.com'))
    expect(await screen.findByText('邮件已发送')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '返回登录' })).toHaveAttribute('href', '/login')
  })
})
