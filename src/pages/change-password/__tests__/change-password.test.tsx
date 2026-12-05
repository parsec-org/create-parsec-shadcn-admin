import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IntlProvider } from 'react-intl'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { changePassword, sendVerificationCode } from '@/api/auth'
import zhCN from '@/i18n/locales/zh-CN'
import ChangePasswordPage from '@/pages/change-password'

vi.mock('@/api/auth', () => ({
  sendVerificationCode: vi.fn(),
  changePassword: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

vi.mock('@/store/auth', () => ({
  useAuth: () => ({
    user: {
      id: 'U-admin',
      name: '管理员',
      email: 'admin@example.com',
      phone: '13800138000',
      role: 'admin',
      permissions: ['*'],
    },
  }),
}))

const mockedSend = vi.mocked(sendVerificationCode)
const mockedChange = vi.mocked(changePassword)

function renderPage() {
  return render(
    <IntlProvider locale="zh-CN" messages={zhCN}>
      <MemoryRouter>
        <ChangePasswordPage />
      </MemoryRouter>
    </IntlProvider>,
  )
}

beforeEach(() => vi.clearAllMocks())

describe('ChangePasswordPage', () => {
  it('展示脱敏的邮箱与手机号选项', async () => {
    const events = userEvent.setup()
    renderPage()

    expect(screen.getByText('通过邮箱或手机号验证码验证身份后设置新密码')).toBeInTheDocument()
    expect(screen.getByDisplayValue('a***@example.com')).toBeInTheDocument()

    await events.click(screen.getByRole('tab', { name: '手机号验证码' }))
    expect(screen.getByDisplayValue('138****8000')).toBeInTheDocument()
  })

  it('发送验证码时携带当前渠道', async () => {
    mockedSend.mockResolvedValue(undefined)
    const events = userEvent.setup()
    renderPage()

    await events.click(screen.getByRole('button', { name: '获取验证码' }))

    await waitFor(() => expect(mockedSend).toHaveBeenCalledWith('email'))
  })

  it('两次密码不一致时阻止提交', async () => {
    mockedSend.mockResolvedValue(undefined)
    mockedChange.mockResolvedValue(undefined)
    const events = userEvent.setup()
    renderPage()

    await events.type(screen.getByLabelText('验证码'), '123456')
    await events.type(screen.getByLabelText('新密码'), 'newpass123')
    await events.type(screen.getByLabelText('确认新密码'), 'different123')
    await events.click(screen.getByRole('button', { name: '确认修改' }))

    expect(await screen.findByText('两次输入的密码不一致')).toBeInTheDocument()
    expect(mockedChange).not.toHaveBeenCalled()
  })

  it('提交正确验证码与新密码后显示成功状态', async () => {
    mockedChange.mockResolvedValue(undefined)
    const events = userEvent.setup()
    renderPage()

    await events.type(screen.getByLabelText('验证码'), '123456')
    await events.type(screen.getByLabelText('新密码'), 'newpass123')
    await events.type(screen.getByLabelText('确认新密码'), 'newpass123')
    await events.click(screen.getByRole('button', { name: '确认修改' }))

    await waitFor(() =>
      expect(mockedChange).toHaveBeenCalledWith({
        channel: 'email',
        code: '123456',
        newPassword: 'newpass123',
      }),
    )
    expect(await screen.findByText('密码修改成功')).toBeInTheDocument()
  })
})
