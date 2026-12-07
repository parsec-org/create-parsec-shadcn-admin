import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'

import { queryKeys } from '@/api/query-keys'
import { deleteUser, getUsers, type User } from '@/api/user'

export interface UsersQuery {
  page: number
  pageSize: number
  keyword: string
  status?: string
  role?: string
}

/** 用户列表数据层：查询、删除与缓存失效统一封装，页面只消费状态 */
export function useUsers(query: UsersQuery) {
  const intl = useIntl()
  const queryClient = useQueryClient()

  const list = useQuery({
    queryKey: queryKeys.users.list(query),
    // signal 让参数变化 / 组件卸载时取消在途请求
    queryFn: ({ signal }) => getUsers(query, { signal }),
    placeholderData: keepPreviousData,
  })

  const remove = useMutation({
    mutationFn: (user: User) => deleteUser(user.id),
    onSuccess: (_result, user) => {
      toast.success(intl.formatMessage({ id: 'users.deleted' }, { name: user.name }))
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })

  return {
    ...list,
    users: list.data?.list ?? [],
    total: list.data?.total ?? 0,
    deleteUser: remove.mutate,
  }
}
