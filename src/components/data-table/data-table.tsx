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
import { getPinnedColumnProps } from './pinned-columns'
import { tableFeatures } from './table-features'
import type { DataTableTable } from './types'
import { useScrollEdges } from './use-scroll-edges'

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

  // 列冻结要求列宽像素精确：`table-fixed` 下若总宽小于容器，浏览器会按比例拉伸列宽，
  // 使 sticky 偏移量（按 size 累加）与真实像素不一致。这里留一个未固定宽度的「弹性列」
  // 吸收多余空间，其余列严格按 size 渲染，固定列偏移量因此始终精确。
  const totalSize = table.getTotalSize()
  let flexColumnId: string | undefined
  let widestSize = -1
  for (const column of table.getVisibleLeafColumns()) {
    if (column.getIsPinned()) continue
    if (column.getSize() > widestSize) {
      widestSize = column.getSize()
      flexColumnId = column.id
    }
  }
  const columnWidth = (id: string, size: number) => (id === flexColumnId ? undefined : size)

  // 固定列的分隔线只在横向滚动后出现，未滚动时与普通表格保持一致
  const { ref: scrollContainerRef, edges } = useScrollEdges<HTMLDivElement>()

  return (
    <Table
      className={className}
      containerRef={scrollContainerRef}
      style={{
        // 没有可用弹性列（如全部冻结）时退回「总宽精确」模式
        width: flexColumnId ? '100%' : totalSize,
        minWidth: totalSize,
      }}
    >
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const pinned = getPinnedColumnProps(table, header.column, edges)
              return (
                <TableHead
                  key={header.id}
                  className={pinned.className}
                  style={{
                    width: columnWidth(header.column.id, header.getSize()),
                    ...pinned.style,
                  }}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              )
            })}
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
              {row.getVisibleCells().map((cell) => {
                const pinned = getPinnedColumnProps(table, cell.column, edges)
                return (
                  <TableCell
                    key={cell.id}
                    className={pinned.className}
                    style={{
                      width: columnWidth(cell.column.id, cell.column.getSize()),
                      ...pinned.style,
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                )
              })}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}
