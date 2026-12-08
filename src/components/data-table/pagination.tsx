import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import type { RowData } from '@tanstack/react-table'
import { useIntl } from 'react-intl'

import { cn, getPageNumbers } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { DataTableTable } from './types'

type DataTablePaginationProps<TData extends RowData> = {
  table: DataTableTable<TData>
  className?: string
}

/** 分页条：每页条数、页码与首页 / 末页 / 上下页 */
export function DataTablePagination<TData extends RowData>({
  table,
  className,
}: DataTablePaginationProps<TData>) {
  const intl = useIntl()
  const currentPage = table.state.pagination.pageIndex + 1
  const totalPages = table.getPageCount()
  const pageNumbers = getPageNumbers(currentPage, totalPages)
  const pageLabel = intl.formatMessage(
    { id: 'dataTable.pageOf' },
    { page: currentPage, total: totalPages },
  )

  return (
    // 窄容器：两行 —— 第一行页码按钮，第二行「页码信息 + 每页条数」
    // 宽容器：单行 —— 左侧每页条数，右侧页码信息与按钮组
    <div
      className={cn(
        'grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 overflow-clip',
        '@2xl/content:flex @2xl/content:items-center @2xl/content:justify-between @2xl/content:gap-6',
        className,
      )}
      style={{ overflowClipMargin: 1 }}
    >
      {/* 页码信息 + 按钮组：窄容器用 display:contents 打散成两个网格项，宽容器重新成组靠右。
          只用一份页码文案，避免响应式双渲染导致重复播报 / 重复匹配。 */}
      <div className="contents @2xl/content:order-2 @2xl/content:flex @2xl/content:items-center @2xl/content:gap-6">
        <span className="order-2 text-sm font-medium whitespace-nowrap">{pageLabel}</span>
        <div className="order-1 col-span-2 flex items-center justify-center gap-2 @2xl/content:order-0">
          <Button
            variant="outline"
            className="size-8 p-0 @max-md/content:hidden"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.firstPage' })}
          >
            <DoubleArrowLeftIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="size-8 p-0"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.prevPage' })}
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>

          {pageNumbers.map((pageNumber, index) =>
            pageNumber === '...' ? (
              <span key={`ellipsis-${index}`} className="text-muted-foreground px-1 text-sm">
                ...
              </span>
            ) : (
              <Button
                key={pageNumber}
                variant={currentPage === pageNumber ? 'default' : 'outline'}
                className="h-8 min-w-8 px-2"
                onClick={() => table.setPageIndex(Number(pageNumber) - 1)}
                aria-label={intl.formatMessage({ id: 'dataTable.goToPage' }, { page: pageNumber })}
              >
                {pageNumber}
              </Button>
            ),
          )}

          <Button
            variant="outline"
            className="size-8 p-0"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.nextPage' })}
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="size-8 p-0 @max-md/content:hidden"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.lastPage' })}
          >
            <DoubleArrowRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 每页条数：窄容器落在第二行右侧，宽容器回到最左侧 */}
      <div className="order-3 flex items-center justify-end gap-2 @2xl/content:order-1 @2xl/content:justify-start">
        <Select
          value={`${table.state.pagination.pageSize}`}
          onValueChange={(value) => {
            table.setPageSize(Number(value))
          }}
        >
          <SelectTrigger
            className="h-8 w-17.5"
            aria-label={intl.formatMessage({ id: 'dataTable.rowsPerPage' })}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {[10, 20, 30, 40, 50].map((pageSize) => (
              <SelectItem key={pageSize} value={`${pageSize}`}>
                {pageSize}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="hidden text-sm font-medium sm:block">
          {intl.formatMessage({ id: 'dataTable.rowsPerPage' })}
        </p>
      </div>
    </div>
  )
}
