import type { ReactNode } from 'react'
import { flexRender, useTable } from '@tanstack/react-table'
import type { ColumnDef, RowData } from '@tanstack/table-core'

import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { tableFeatures } from './table-features'
import type { DataTableTable } from './types'

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<typeof tableFeatures, TData>[]
  data: TData[]
  /** 外部创建的表格实例；提供时工具栏 / 分页 / 批量操作与表格共享同一状态 */
  table?: DataTableTable<TData>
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
  table: externalTable,
  isLoading = false,
  emptyText,
  skeletonRows = 10,
  className = 'table-fixed',
}: DataTableProps<TData>) {
  const internalTable = useTable({ features: tableFeatures, data, columns })
  const table = externalTable ?? internalTable
  // 服务端已处理筛选与分页，这里只应用表格的本地排序结果
  const rows = table.getSortedRowModel().rows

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
        ) : rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length} className="text-muted-foreground h-24 text-center">
              {emptyText}
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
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
