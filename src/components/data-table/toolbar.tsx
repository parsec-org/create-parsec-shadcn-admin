import type { ComponentType } from 'react'
import { X } from 'lucide-react'
import type { RowData } from '@tanstack/react-table'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTableFacetedFilter } from './faceted-filter'
import { DataTableViewOptions } from './view-options'
import type { DataTableTable } from './types'

type DataTableToolbarProps<TData extends RowData> = {
  table: DataTableTable<TData>
  searchPlaceholder?: string
  searchKey?: string
  filters?: {
    columnId: string
    title: string
    options: {
      label: string
      value: string
      icon?: ComponentType<{ className?: string }>
    }[]
  }[]
}

/** 工具栏：关键词搜索 + 分面筛选 + 重置 + 列显隐 */
export function DataTableToolbar<TData extends RowData>({
  table,
  searchPlaceholder,
  searchKey,
  filters = [],
}: DataTableToolbarProps<TData>) {
  const intl = useIntl()
  const isFiltered = table.state.columnFilters.length > 0 || Boolean(table.state.globalFilter)

  const searchInput = (
    <Input
      placeholder={searchPlaceholder ?? intl.formatMessage({ id: 'dataTable.filter' })}
      value={
        (searchKey
          ? (table.getColumn(searchKey)?.getFilterValue() as string)
          : (table.state.globalFilter as string)) ?? ''
      }
      onChange={(event) =>
        searchKey
          ? table.getColumn(searchKey)?.setFilterValue(event.target.value)
          : table.setGlobalFilter(event.target.value)
      }
      className="h-8 w-37.5 lg:w-62.5"
    />
  )

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2">
        {searchInput}
        <div className="flex gap-x-2">
          {filters.map((filter) => {
            const column = table.getColumn(filter.columnId)
            if (!column) return null
            return (
              <DataTableFacetedFilter
                key={filter.columnId}
                column={column}
                title={filter.title}
                options={filter.options}
              />
            )
          })}
        </div>
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => {
              table.resetColumnFilters()
              table.setGlobalFilter('')
            }}
            className="h-8 px-2 lg:px-3"
          >
            {intl.formatMessage({ id: 'dataTable.reset' })}
            <X className="ms-2 size-4" />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  )
}
