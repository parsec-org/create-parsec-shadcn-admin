import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/table-core'
import {
  MoreHorizontal,
  Shield,
  ShieldCheck,
  Trash2,
  UserPen,
  Eye,
  UserRound,
  Wallet,
} from 'lucide-react'
import { useIntl } from 'react-intl'
import { Link } from 'react-router-dom'

import type { User } from '@/api/user'
import { Can } from '@/components/auth/can'
import { DataTableColumnHeader, tableFeatures } from '@/components/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PERMISSIONS } from '@/lib/permissions'

export interface UserColumnsOptions {
  onDelete: (user: User) => void
  onEdit: (user: User) => void
  onDetail: (user: User) => void
}

const STATUS_STYLES: Record<User['status'], string> = {
  active:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  invited:
    'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
  suspended:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300',
  inactive: 'border-border bg-muted text-muted-foreground',
}

const ROLE_ICONS: Record<string, typeof UserRound> = {
  manager: UserRound,
  cashier: Wallet,
  admin: Shield,
  superadmin: ShieldCheck,
}

/** 用户列表列定义：排序 / 显隐 / 选择均由表格实例统一管理 */
export function useUserColumns({ onDelete, onEdit, onDetail }: UserColumnsOptions) {
  const intl = useIntl()

  return useMemo<ColumnDef<typeof tableFeatures, User>[]>(
    () => [
      {
        id: 'select',
        size: 44,
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllRowsSelected()
                ? true
                : table.getIsSomeRowsSelected()
                  ? 'indeterminate'
                  : false
            }
            onCheckedChange={(value) => table.toggleAllRowsSelected(Boolean(value))}
            aria-label={intl.formatMessage({ id: 'users.selectAll' })}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
            aria-label={intl.formatMessage({ id: 'users.selectRow' }, { name: row.original.name })}
          />
        ),
      },
      {
        id: 'username',
        accessorKey: 'username',
        size: 180,
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={intl.formatMessage({ id: 'users.col.username' })}
          />
        ),
        cell: ({ row }) => (
          <Link
            to={`/users/${row.original.id}`}
            className="text-sm font-medium hover:underline"
            title={intl.formatMessage({ id: 'users.viewDetail' })}
          >
            {row.original.username}
          </Link>
        ),
      },
      {
        accessorKey: 'name',
        size: 160,
        header: intl.formatMessage({ id: 'users.col.name' }),
        cell: ({ row }) => <span className="text-sm">{row.original.name}</span>,
      },
      {
        id: 'email',
        accessorKey: 'email',
        size: 240,
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={intl.formatMessage({ id: 'users.col.email' })}
          />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">{row.original.email}</span>
        ),
      },
      {
        id: 'phone',
        accessorKey: 'phone',
        size: 150,
        header: intl.formatMessage({ id: 'users.col.phone' }),
        cell: ({ row }) => (
          <span className="text-muted-foreground text-sm">{row.original.phone}</span>
        ),
      },
      {
        accessorKey: 'status',
        size: 110,
        header: intl.formatMessage({ id: 'users.col.status' }),
        cell: ({ row }) => {
          const status = row.original.status
          return (
            <Badge variant="outline" className={STATUS_STYLES[status]}>
              {intl.formatMessage({ id: `users.status.${status}` })}
            </Badge>
          )
        },
      },
      {
        accessorKey: 'role',
        size: 120,
        header: intl.formatMessage({ id: 'users.col.role' }),
        cell: ({ row }) => {
          const role = row.original.role
          const Icon = ROLE_ICONS[role] ?? UserRound
          return (
            <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <Icon className="size-3.5" />
              {intl.formatMessage({ id: `role.${role}`, defaultMessage: role })}
            </span>
          )
        },
      },
      {
        id: 'actions',
        size: 64,
        enableSorting: false,
        enableHiding: false,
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
                  <Can permission={PERMISSIONS.userView}>
                    <DropdownMenuItem onClick={() => onDetail(user)}>
                      {intl.formatMessage({ id: 'users.viewDetail' })}
                      <DropdownMenuShortcut>
                        <Eye />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  </Can>
                  <Can permission={PERMISSIONS.userUpdate}>
                    <DropdownMenuItem onClick={() => onEdit(user)}>
                      {intl.formatMessage({ id: 'users.edit' })}
                      <DropdownMenuShortcut>
                        <UserPen />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  </Can>
                  <Can permission={PERMISSIONS.userDelete}>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(user)}>
                      {intl.formatMessage({ id: 'users.delete' })}
                      <DropdownMenuShortcut>
                        <Trash2 />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  </Can>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [intl, onDelete, onDetail, onEdit],
  )
}
