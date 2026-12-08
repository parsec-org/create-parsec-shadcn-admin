import { useCallback, useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useIntl } from 'react-intl'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import type { User } from '@/api/user'
import { Can } from '@/components/auth/can'
import {
  DataTable,
  DataTableBulkActions,
  DataTablePagination,
  DataTableToolbar,
  tableFeatures,
} from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { useUsers } from '@/hooks/use-users'
import { PERMISSIONS } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { useUserColumns } from '@/pages/users/columns'
import {
  type ColumnFiltersState,
  type ColumnPinningState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from '@tanstack/react-table'

const STATUSES = ['active', 'invited', 'suspended', 'inactive'] as const
const ROLES = ['manager', 'cashier', 'admin', 'superadmin'] as const

export default function UsersTable() {
  const intl = useIntl()
  const navigate = useNavigate()

  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({})
  // 列冻结：勾选列 + 用户名固定在左侧，横向滚动（移动端）时保持可见
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    start: ['select', 'username'],
    end: [],
  })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 })

  // 关键词防抖，避免每个字符都触发请求
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(globalFilter), 250)
    return () => clearTimeout(timer)
  }, [globalFilter])

  const statusFilter =
    (columnFilters.find((filter) => filter.id === 'status')?.value as string[] | undefined)?.[0] ??
    ''
  const roleFilter =
    (columnFilters.find((filter) => filter.id === 'role')?.value as string[] | undefined)?.[0] ?? ''

  const { users, total, isLoading, isFetching, isError, refetch, deleteUser } = useUsers({
    page: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    keyword: debouncedKeyword,
    status: statusFilter,
    role: roleFilter,
  })

  // 删除最后一条时回退一页
  useEffect(() => {
    if (users.length === 0 && pagination.pageIndex > 0 && !isFetching) {
      setPagination((current) => ({ ...current, pageIndex: current.pageIndex - 1 }))
    }
  }, [users.length, pagination.pageIndex, isFetching])

  const handleDelete = useCallback((user: User) => deleteUser(user), [deleteUser])
  const handleEdit = useCallback(
    (user: User) => toast.info(intl.formatMessage({ id: 'users.editDemo' }, { name: user.name })),
    [intl],
  )
  const handleDetail = useCallback((user: User) => navigate(`/users/${user.id}`), [navigate])

  const columns = useUserColumns({
    onDelete: handleDelete,
    onEdit: handleEdit,
    onDetail: handleDetail,
  })

  const table = useTable({
    features: tableFeatures,
    data: users,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      columnPinning,
      rowSelection,
      globalFilter,
      pagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getRowId: (row) => row.id,
    enableRowSelection: true,
    // 过滤与分页由服务端（Mock）处理，避免对当前页数据二次过滤
    manualFiltering: true,
    manualPagination: true,
    pageCount: Math.max(1, Math.ceil(total / pagination.pageSize)),
  })

  const filters = useMemo(
    () => [
      {
        columnId: 'status',
        title: intl.formatMessage({ id: 'users.statusFilter' }),
        options: STATUSES.map((value) => ({
          label: intl.formatMessage({ id: `users.status.${value}` }),
          value,
        })),
      },
      {
        columnId: 'role',
        title: intl.formatMessage({ id: 'users.roleFilter' }),
        options: ROLES.map((value) => ({
          label: intl.formatMessage({ id: `role.${value}` }),
          value,
        })),
      },
    ],
    [intl],
  )

  return (
    <div className={cn('max-sm:has-[div[role="toolbar"]]:mb-16', 'flex flex-1 flex-col gap-4')}>
      <div className="mb-4">
        <DataTableToolbar
          table={table}
          searchPlaceholder={intl.formatMessage({ id: 'users.filter' })}
          filters={filters}
        />
      </div>

      {isError && (
        <div className="border-destructive/40 bg-destructive/5 mb-4 flex items-center justify-between gap-4 rounded-md border p-3">
          <span className="text-sm">{intl.formatMessage({ id: 'users.loadError' })}</span>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {intl.formatMessage({ id: 'error.retry' })}
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-md border">
        <DataTable
          table={table}
          columns={columns}
          data={users}
          isLoading={isLoading}
          emptyText={intl.formatMessage({ id: 'users.empty' })}
        />
      </div>
      <DataTablePagination table={table} className="mt-4" />
      <DataTableBulkActions table={table} entityName={intl.formatMessage({ id: 'users.entity' })}>
        <Can permission={PERMISSIONS.userDelete}>
          <Button
            variant="destructive"
            size="sm"
            className="max-sm:size-8 max-sm:px-0"
            onClick={() => toast.info(intl.formatMessage({ id: 'users.bulkDeleteDemo' }))}
          >
            <Trash2 />
            <span className="max-sm:sr-only">{intl.formatMessage({ id: 'users.delete' })}</span>
          </Button>
        </Can>
      </DataTableBulkActions>
    </div>
  )
}
