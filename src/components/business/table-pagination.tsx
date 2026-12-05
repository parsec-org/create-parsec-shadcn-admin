import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const PAGE_SIZE_OPTIONS = [10, 25, 50]

export interface TablePaginationProps {
  page: number
  pageSize: number
  total: number
  isFetching?: boolean
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

/** 通用分页条：总数、每页条数、上一页 / 下一页 */
export function TablePagination({
  page,
  pageSize,
  total,
  isFetching = false,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const intl = useIntl()
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  return (
    <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <span className="text-muted-foreground text-sm">
        {intl.formatMessage({ id: 'common.total' }, { total })}
      </span>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium whitespace-nowrap">
            {intl.formatMessage({ id: 'common.pageSize' })}
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => onPageSizeChange(Number(value))}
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => onPageChange(page - 1)}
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
            onClick={() => onPageChange(page + 1)}
          >
            {intl.formatMessage({ id: 'common.nextPage' })}
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
