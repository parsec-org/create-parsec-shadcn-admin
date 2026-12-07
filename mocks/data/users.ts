import type { User } from '@/api/user'
import type { PageParams, PageResult } from '@/types/api'

/**
 * Mock 用户数据集。
 * 仅在开发 / 演示环境通过 mock adapter 使用，生产构建不会发起这些请求。
 * 字段与 User List 设计图对齐：username / name / email / phone / status / role。
 */

const firstNames = [
  'Citalii',
  'Taurean',
  'Efrain',
  'Jill',
  'Unique',
  'Maryann',
  'Kristin',
  'Sergio',
  'Krystal',
  'Gregorio',
  'Jena',
  'Arnold',
  'Ursula',
  'Karla',
  'Mckayla',
  'Domenic',
  'Angie',
  'Chauncey',
  'Mindy',
  'Cleora',
  'Laura',
  'Rudy',
  'Savannah',
  'Kristopher',
  'Iana',
  'Krista',
  'Alene',
  'Linda',
  'Nick',
  'Randall',
]

const lastNames = [
  'Spinka',
  'Stark',
  'Schuster',
  'Moscicki',
  'Bayer',
  'Lubowitz',
  'Kirlin',
  'Ebert',
  'Prosacco',
  'Parker',
  'Satterfield',
  'Schaden',
  'Witting',
  'Okeefe',
  'Farrell',
  'Cummerata',
  'Hickle',
  'Collier',
  'Hegmann',
  'Davis',
  'Hayes',
  'Rippin',
  'Kessler',
  'Koepp',
  'Schiller',
  'Sipes',
  'Hane',
  'Mayer',
  'Nolan',
  'Waters',
]

const roles: User['role'][] = ['manager', 'cashier', 'admin', 'superadmin']
const statuses: User['status'][] = [
  'suspended',
  'suspended',
  'active',
  'invited',
  'suspended',
  'active',
  'active',
  'suspended',
  'invited',
  'invited',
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
  const first = firstNames[i % firstNames.length]
  const last = lastNames[(i * 7) % lastNames.length]
  const month = String((i % 12) + 1).padStart(2, '0')
  const day = String((i % 28) + 1).padStart(2, '0')
  const hour = String((i * 3) % 24).padStart(2, '0')
  const minute = String((i * 11) % 60).padStart(2, '0')
  const second = String((i * 7) % 60).padStart(2, '0')
  const phone = String(7000000000 + i * 137911).slice(0, 10)

  return {
    id: `U${String(i + 1).padStart(3, '0')}`,
    username: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}`,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}_${last.toLowerCase()}${i + 1}@example.com`,
    phone: `+1${phone}`,
    role: roles[i % roles.length],
    status: statuses[i % statuses.length],
    createdAt: `2025-${month}-${day} ${hour}:${minute}:${second}`,
  }
})

/** 分页 + 关键词 + 状态 / 角色筛选 */
export function listUsers(params: PageParams = {}): PageResult<User> {
  const { page = 1, pageSize = 10, keyword = '', status = '', role = '' } = params
  const kw = keyword.trim().toLowerCase()

  const filtered = mockUsers.filter((user) => {
    if (status && user.status !== status) return false
    if (role && user.role !== role) return false
    if (!kw) return true
    return (
      user.username.toLowerCase().includes(kw) ||
      user.name.toLowerCase().includes(kw) ||
      user.email.toLowerCase().includes(kw) ||
      user.role.toLowerCase().includes(kw)
    )
  })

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
