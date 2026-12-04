import type { PageParams } from '@/types/api'

/**
 * Query Key 统一管理。
 * 约定：列表类 key 包含查询参数，详情类 key 包含业务 id，
 * 便于按前缀批量失效（如 `queryKeys.users.all`）。
 */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: () => [...queryKeys.auth.all, 'profile'] as const,
  },
  users: {
    all: ['users'] as const,
    list: (params: PageParams) => [...queryKeys.users.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.users.all, 'detail', id] as const,
  },
}
