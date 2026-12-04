import { useCallback, useEffect, useMemo, useState } from 'react'
import { flexRender, useTable } from '@tanstack/react-table'
import {
  columnSizingFeature,
  columnVisibilityFeature,
  coreFeatures,
  type ColumnDef,
} from '@tanstack/table-core'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, MoreHorizontal, Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { useIntl } from 'react-intl'

import { queryKeys } from '@/api/query-keys'
import { deleteUser, getUsers, type User } from '@/api/user'
import { Can } from '@/components/auth/can'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardAction,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PERMISSIONS } from '@/lib/permissions'

const PAGE_SIZE_OPTIONS = [10, 25, 50]

// 表格启用的 features：核心 + 列宽（getSize）+ 列可见性（getVisibleCells）
const tableFeatures = {
  ...coreFeatures,
  columnSizingFeature,
  columnVisibilityFeature,
}

export default function UsersPage() {
  const intl = useIntl()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // 服务端状态：分页 / 关键词变化自动请求，切换分页时保留上一页数据避免闪烁
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: queryKeys.users.list({ page, pageSize, keyword: searchKeyword }),
    queryFn: () => getUsers({ page, pageSize, keyword: searchKeyword }),
    placeholderData: keepPreviousData,
  })

  const users = data?.list ?? []
  const total = data?.total ?? 0

  // 变更后按 users 前缀批量失效，列表与详情自动刷新
  const deleteMutation = useMutation({
    mutationFn: (user: User) => deleteUser(user.id),
    onSuccess: (_result, user) => {
      toast.success(intl.formatMessage({ id: 'users.deleted' }, { name: user.name }))
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })

  // 删除最后一条时回退一页
  useEffect(() => {
    if (users.length === 0 && page > 1 && !isFetching) {
      setPage((current) => current - 1)
    }
  }, [users.length, page, isFetching])

  const handleDelete = useCallback(
    (user: User) => {
      deleteMutation.mutate(user)
    },
    [deleteMutation],
  )

  const columns = useMemo<ColumnDef<typeof tableFeatures, User>[]>(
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
                    <DropdownMenuItem variant="destructive" onClick={() => handleDelete(user)}>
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
    [handleDelete, navigate, intl],
  )

  const table = useTable({
    features: tableFeatures,
    data: users,
    columns,
  })

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  /** 触发查询：重置到第一页 */
  const handleSearch = () => {
    setPage(1)
    setSearchKeyword(keyword)
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-4 space-y-0">
          <div className="flex flex-col gap-1.5">
            <CardTitle>{intl.formatMessage({ id: 'users.title' })}</CardTitle>
            <CardDescription>{intl.formatMessage({ id: 'users.description' })}</CardDescription>
          </div>
          <CardAction>
            <Can permission={PERMISSIONS.userCreate}>
              <Button onClick={() => toast.info(intl.formatMessage({ id: 'users.createDemo' }))}>
                <Plus />
                {intl.formatMessage({ id: 'users.create' })}
              </Button>
            </Can>
          </CardAction>
        </CardHeader>
        <CardContent>
          {/* 搜索 */}
          <div className="mb-4 flex max-w-sm items-center gap-2">
            <div className="relative flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                placeholder={intl.formatMessage({ id: 'users.searchPlaceholder' })}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch()
                }}
                className="pl-8"
              />
            </div>
            <Button onClick={handleSearch}>{intl.formatMessage({ id: 'common.search' })}</Button>
            <Button
              variant="outline"
              disabled={isFetching}
              onClick={() => void refetch()}
              aria-label={intl.formatMessage({ id: 'common.refresh' })}
            >
              {intl.formatMessage({ id: 'common.refresh' })}
            </Button>
          </div>

          {/* 加载失败 */}
          {isError && (
            <div className="border-destructive/40 bg-destructive/5 mb-4 flex items-center justify-between gap-4 rounded-md border p-3">
              <span className="text-sm">{intl.formatMessage({ id: 'users.loadError' })}</span>
              <Button variant="outline" size="sm" onClick={() => void refetch()}>
                {intl.formatMessage({ id: 'error.retry' })}
              </Button>
            </div>
          )}

          {/* 表格 */}
          <Table className="table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} style={{ width: header.getSize() }}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    {columns.map((_, colIndex) => (
                      <TableCell key={colIndex}>
                        {colIndex === 0 ? (
                          <div className="flex items-center gap-3">
                            <Skeleton className="size-8 rounded-full" />
                            <div className="flex flex-col gap-1">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-3 w-36" />
                            </div>
                          </div>
                        ) : (
                          <Skeleton className="h-4 w-16" />
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="text-muted-foreground h-24 text-center"
                  >
                    {intl.formatMessage({ id: 'users.empty' })}
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} style={{ width: cell.column.getSize() }}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* 分页 */}
          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <span className="text-muted-foreground text-sm">
              {intl.formatMessage({ id: 'common.total' }, { total })}
            </span>
            <div className="flex items-center gap-6">
              {/* 每页条数 */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium whitespace-nowrap">
                  {intl.formatMessage({ id: 'common.pageSize' })}
                </span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => {
                    setPage(1)
                    setPageSize(Number(value))
                  }}
                  disabled={isFetching}
                >
                  <SelectTrigger size="sm" className="w-18">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* 上一页 / 下一页 */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft />
                  {intl.formatMessage({ id: 'common.prevPage' })}
                </Button>
                <span className="text-muted-foreground text-sm whitespace-nowrap">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages || isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {intl.formatMessage({ id: 'common.nextPage' })}
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
