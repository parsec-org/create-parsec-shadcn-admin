import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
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
  const currentPage = (table.state.pagination?.pageIndex ?? 0) + 1
  const totalPages = table.getPageCount()
  const pageNumbers = getPageNumbers(currentPage, totalPages)
  const pageLabel = intl.formatMessage(
    { id: 'dataTable.pageOf' },
    { page: currentPage, total: totalPages },
  )

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-4 px-2', className)}>
      <div className="flex items-center gap-2">
        <Select
          value={`${table.state.pagination?.pageSize ?? 10}`}
          onValueChange={(value) => table.setPageSize(Number(value))}
        >
          <SelectTrigger
            size="sm"
            className="w-16"
            aria-label={intl.formatMessage({ id: 'dataTable.rowsPerPage' })}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {[10, 20, 30, 40, 50].map((size) => (
              <SelectItem key={size} value={`${size}`}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-muted-foreground hidden text-sm font-medium sm:block">
          {intl.formatMessage({ id: 'dataTable.rowsPerPage' })}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm font-medium whitespace-nowrap">{pageLabel}</span>
        <div className="flex flex-wrap items-center justify-end gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            className="@max-md/content:hidden"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.firstPage' })}
          >
            <ChevronsLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.prevPage' })}
          >
            <ChevronLeft />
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
                size="icon-sm"
                onClick={() => table.setPageIndex(Number(pageNumber) - 1)}
                aria-label={intl.formatMessage({ id: 'dataTable.goToPage' }, { page: pageNumber })}
              >
                {pageNumber}
              </Button>
            ),
          )}
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.nextPage' })}
          >
            <ChevronRight />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            className="@max-md/content:hidden"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            aria-label={intl.formatMessage({ id: 'dataTable.lastPage' })}
          >
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
