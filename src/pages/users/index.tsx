import { useEffect, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'

import { Can } from '@/components/auth/can'
import { DataTable } from '@/components/business/data-table'
import { TablePagination } from '@/components/business/table-pagination'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useUsers } from '@/hooks/use-users'
import { PERMISSIONS } from '@/lib/permissions'
import { useUserColumns } from './columns'

export default function UsersPage() {
  const intl = useIntl()

  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const { users, total, isLoading, isFetching, isError, refetch, deleteUser } = useUsers({
    page,
    pageSize,
    keyword: searchKeyword,
  })
  const columns = useUserColumns(deleteUser)

  // 删除最后一条时回退一页
  useEffect(() => {
    if (users.length === 0 && page > 1 && !isFetching) {
      setPage((current) => current - 1)
    }
  }, [users.length, page, isFetching])

  const handleSearch = () => {
    setPage(1)
    setSearchKeyword(keyword)
  }

  const handlePageSizeChange = (size: number) => {
    setPage(1)
    setPageSize(size)
  }

  return (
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
        <div className="mb-4 flex max-w-sm items-center gap-2">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              aria-label={intl.formatMessage({ id: 'users.searchPlaceholder' })}
              placeholder={intl.formatMessage({ id: 'users.searchPlaceholder' })}
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') handleSearch()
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

        {isError && (
          <div className="border-destructive/40 bg-destructive/5 mb-4 flex items-center justify-between gap-4 rounded-md border p-3">
            <span className="text-sm">{intl.formatMessage({ id: 'users.loadError' })}</span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              {intl.formatMessage({ id: 'error.retry' })}
            </Button>
          </div>
        )}

        <DataTable
          columns={columns}
          data={users}
          isLoading={isLoading}
          emptyText={intl.formatMessage({ id: 'users.empty' })}
        />

        <TablePagination
          page={page}
          pageSize={pageSize}
          total={total}
          isFetching={isFetching}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </CardContent>
    </Card>
  )
}
