import type { User } from '@/api/user'
import type { PageParams, PageResult } from '@/types/api'

/**
 * Mock 用户数据集。
 * 仅在开发 / 演示环境通过 mock adapter 使用，生产构建不会发起这些请求。
 */

const roles = ['admin', 'editor', 'guest', 'operator']
const surnames = [
  '张',
  '李',
  '王',
  '刘',
  '陈',
  '杨',
  '赵',
  '黄',
  '周',
  '吴',
  '徐',
  '孙',
  '马',
  '朱',
  '胡',
  '郭',
  '何',
  '林',
  '罗',
  '高',
]
const givenNames = [
  '伟',
  '芳',
  '娜',
  '敏',
  '静',
  '强',
  '磊',
  '军',
  '洋',
  '勇',
  '艳',
  '杰',
  '涛',
  '明',
  '超',
  '秀英',
  '霞',
  '平',
  '刚',
  '桂英',
]

/** 本地时间格式化为 `YYYY-MM-DD HH:mm:ss`，与后端 createdAt 保持一致 */
function formatDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
  ].join(' ')
}

let mockUsers: User[] = Array.from({ length: 46 }, (_, i) => {
  const surname = surnames[i % surnames.length]
  const given = givenNames[(i * 7) % givenNames.length]
  const month = String((i % 12) + 1).padStart(2, '0')
  const day = String((i % 28) + 1).padStart(2, '0')
  const hour = String((i * 3) % 24).padStart(2, '0')
  const minute = String((i * 11) % 60).padStart(2, '0')
  const second = String((i * 7) % 60).padStart(2, '0')
  return {
    id: `U${String(i + 1).padStart(3, '0')}`,
    name: surname + given,
    email: `user${i + 1}@example.com`,
    role: roles[i % roles.length],
    status: (i % 4 === 0 ? 'disabled' : 'active') as User['status'],
    createdAt: `2025-${month}-${day} ${hour}:${minute}:${second}`,
  }
})

/** 分页 + 关键词查询 */
export function listUsers(params: PageParams = {}): PageResult<User> {
  const { page = 1, pageSize = 10, keyword = '' } = params
  const kw = keyword.trim().toLowerCase()

  const filtered = kw
    ? mockUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(kw) ||
          u.email.toLowerCase().includes(kw) ||
          u.role.toLowerCase().includes(kw),
      )
    : mockUsers

  const start = (page - 1) * pageSize
  return {
    list: filtered.slice(start, start + pageSize),
    total: filtered.length,
  }
}

export function findUser(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id)
}

export function createMockUser(input: Omit<User, 'id' | 'createdAt'>): User {
  const id = `U${String(mockUsers.length + 1).padStart(3, '0')}`
  const user: User = {
    id,
    ...input,
    createdAt: formatDateTime(new Date()),
  }
  mockUsers = [user, ...mockUsers]
  return user
}

export function updateMockUser(id: string, input: Partial<Omit<User, 'id' | 'createdAt'>>) {
  const index = mockUsers.findIndex((u) => u.id === id)
  if (index === -1) return undefined
  mockUsers[index] = { ...mockUsers[index], ...input }
  return mockUsers[index]
}

export function removeMockUser(id: string): boolean {
  const index = mockUsers.findIndex((u) => u.id === id)
  if (index === -1) return false
  mockUsers.splice(index, 1)
  return true
}
