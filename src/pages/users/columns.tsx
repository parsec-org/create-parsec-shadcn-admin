import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/table-core'
import { MoreHorizontal } from 'lucide-react'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

import type { User } from '@/api/user'
import { Can } from '@/components/auth/can'
import { tableFeatures } from '@/components/business/table-features'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PERMISSIONS } from '@/lib/permissions'

/** 用户列表列定义：与页面状态解耦，便于单独测试与复用 */
export function useUserColumns(onDelete: (user: User) => void) {
  const intl = useIntl()
  const navigate = useNavigate()

  return useMemo<ColumnDef<typeof tableFeatures, User>[]>(
    () => [
      {
        id: 'user',
        header: intl.formatMessage({ id: 'users.col.user' }),
        size: 320,
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarFallback>{user.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium">{user.name}</span>
                <span className="text-muted-foreground text-xs">{user.email}</span>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'role',
        header: intl.formatMessage({ id: 'users.col.role' }),
        size: 120,
        // 后端可能返回内置角色以外的编码，缺翻译时回退为原始值
        cell: ({ row }) =>
          intl.formatMessage({
            id: `role.${row.original.role}`,
            defaultMessage: row.original.role,
          }),
      },
      {
        accessorKey: 'status',
        header: intl.formatMessage({ id: 'users.col.status' }),
        size: 100,
        cell: ({ row }) => {
          const user = row.original
          return (
            <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
              {intl.formatMessage({
                id: user.status === 'active' ? 'users.status.active' : 'users.status.disabled',
              })}
            </Badge>
          )
        },
      },
      {
        accessorKey: 'createdAt',
        header: intl.formatMessage({ id: 'users.col.createdAt' }),
        size: 140,
        cell: ({ row }) => <span className="text-muted-foreground">{row.original.createdAt}</span>,
      },
      {
        id: 'actions',
        size: 60,
        header: () => (
          <span className="sr-only">{intl.formatMessage({ id: 'common.actions' })}</span>
        ),
        cell: ({ row }) => {
          const user = row.original
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal />
                    <span className="sr-only">{intl.formatMessage({ id: 'common.actions' })}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    {intl.formatMessage({ id: 'common.actions' })}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(`/users/${user.id}`)}>
                    {intl.formatMessage({ id: 'users.viewDetail' })}
                  </DropdownMenuItem>
                  <Can permission={PERMISSIONS.userUpdate}>
                    <DropdownMenuItem
                      onClick={() =>
                        toast.info(
                          intl.formatMessage({ id: 'users.editDemo' }, { name: user.name }),
                        )
                      }
                    >
                      {intl.formatMessage({ id: 'users.edit' })}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => toast.info(intl.formatMessage({ id: 'users.resetDemo' }))}
                    >
                      {intl.formatMessage({ id: 'users.resetPassword' })}
                    </DropdownMenuItem>
                  </Can>
                  <Can permission={PERMISSIONS.userDelete}>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(user)}>
                      {intl.formatMessage({ id: 'users.delete' })}
                    </DropdownMenuItem>
                  </Can>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [intl, navigate, onDelete],
  )
}
