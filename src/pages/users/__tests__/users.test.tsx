import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IntlProvider } from 'react-intl'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getUsers, type User } from '@/api/user'
import zhCN from '@/i18n/locales/zh-CN'
import UsersPage from '@/pages/users'

vi.mock('@/api/user', () => ({
  getUsers: vi.fn(),
  deleteUser: vi.fn(),
}))

// 页面内使用 <Can> 做按钮级鉴权，直接注入管理员权限
vi.mock('@/store/auth', () => ({
  useAuth: () => ({
    user: {
      id: 'U-admin',
      name: '管理员',
      email: 'admin@example.com',
      role: 'admin',
      permissions: ['*'],
    },
    status: 'authenticated',
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
    hasPermission: () => true,
    hasRole: () => true,
  }),
}))

const mockedGetUsers = vi.mocked(getUsers)

const user: User = {
  id: 'U001',
  username: 'zhangsan',
  name: '张三',
  email: 'zhangsan@example.com',
  phone: '+13800138000',
  role: 'admin',
  status: 'active',
  createdAt: '2025-01-01 09:10:11',
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <IntlProvider locale="zh-CN" messages={zhCN}>
        <MemoryRouter>
          <UsersPage />
        </MemoryRouter>
      </IntlProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('UsersPage', () => {
  it('加载成功后渲染用户数据与总数', async () => {
    mockedGetUsers.mockResolvedValue({ list: [user], total: 1 })

    renderPage()

    expect(await screen.findByText('张三')).toBeInTheDocument()
    expect(screen.getByText('zhangsan@example.com')).toBeInTheDocument()
    expect(screen.getByText('第 1 页 / 共 1 页')).toBeInTheDocument()
  })

  it('查询时携带关键词并重置到第一页', async () => {
    mockedGetUsers.mockResolvedValue({ list: [user], total: 1 })
    const events = userEvent.setup()

    renderPage()
    await screen.findByText('张三')

    await events.type(screen.getByPlaceholderText('筛选用户...'), 'zhang')

    await waitFor(() => {
      expect(mockedGetUsers).toHaveBeenLastCalledWith(
        { page: 1, pageSize: 10, keyword: 'zhang', status: '', role: '' },
        { signal: expect.any(AbortSignal) },
      )
    })
  })

  it('接口失败时展示错误提示与重试入口', async () => {
    mockedGetUsers.mockRejectedValue(new Error('network'))
    const events = userEvent.setup()

    renderPage()

    expect(await screen.findByText('用户列表加载失败，请稍后重试')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument()

    mockedGetUsers.mockResolvedValue({ list: [user], total: 1 })
    await events.click(screen.getByRole('button', { name: '重试' }))
    expect(await screen.findByText('张三')).toBeInTheDocument()
  })
})
