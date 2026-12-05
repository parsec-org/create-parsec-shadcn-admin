import type { ReactNode } from 'react'
import { flexRender, useTable } from '@tanstack/react-table'
import type { ColumnDef, RowData } from '@tanstack/table-core'

import { Skeleton } from '@/components/ui/skeleton'
import { tableFeatures } from '@/components/business/table-features'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<typeof tableFeatures, TData>[]
  data: TData[]
  /** 首屏加载态：渲染骨架行 */
  isLoading?: boolean
  /** 空数据文案 */
  emptyText: ReactNode
  skeletonRows?: number
  className?: string
}

/** 通用表格：统一处理列渲染、加载骨架与空态，业务页只需提供列定义与数据 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  isLoading = false,
  emptyText,
  skeletonRows = 10,
  className = 'table-fixed',
}: DataTableProps<TData>) {
  const table = useTable({ features: tableFeatures, data, columns })

  return (
    <Table className={className}>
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
          Array.from({ length: skeletonRows }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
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
            <TableCell colSpan={columns.length} className="text-muted-foreground h-24 text-center">
              {emptyText}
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
  )
}
