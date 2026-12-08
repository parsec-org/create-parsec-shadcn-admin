import type { CSSProperties } from 'react'
import type { RowData } from '@tanstack/react-table'

import { cn } from '@/lib/utils'
import type { DataTableColumn, DataTableTable } from './types'
import type { ScrollEdges } from './use-scroll-edges'

/** 滚动后的分隔线：1px 实线 + 一层很轻的渐变，制造「浮起」的层次感 */
const START_SEPARATOR =
  'shadow-[inset_-1px_0_0_0_var(--border),inset_-8px_0_8px_-8px_rgba(0,0,0,0.10)]'
const END_SEPARATOR = 'shadow-[inset_1px_0_0_0_var(--border),inset_8px_0_8px_-8px_rgba(0,0,0,0.10)]'

export interface PinnedColumnProps {
  style?: CSSProperties
  className?: string
}

/**
 * 固定列（列冻结）的全部渲染属性：sticky 定位 + 边界分隔。
 *
 * TanStack 的 columnPinning 只维护「哪些列固定、固定在 start / end 哪一侧」以及列的先后顺序，
 * 并不产出 CSS，因此这里按同侧可见固定列的 `size` 依次累加出 sticky 偏移量。
 *
 * 前提：表格为 `table-fixed` 且列宽按 size 精确渲染（见 DataTable 里的「弹性列」处理）。
 * 否则浏览器会把列宽按比例拉伸，偏移量与实际渲染像素不一致，固定列会错位。
 *
 * 分隔线规则：
 * - 只有贴着可滚动区域的那一列（start 区最后一列 / end 区第一列）需要分隔线；
 * - 且只在对应方向确实还有被遮住的内容时出现，未横向滚动时与普通表格完全一致。
 */
export function getPinnedColumnProps<TData extends RowData>(
  table: DataTableTable<TData>,
  column: DataTableColumn<TData>,
  edges?: ScrollEdges,
): PinnedColumnProps {
  const pinned = column.getIsPinned()
  if (!pinned) return {}

  // 用「可见」叶子列计算，避免固定列被 hidden 后偏移量出现空洞
  const sideColumns =
    pinned === 'start' ? table.getStartVisibleLeafColumns() : table.getEndVisibleLeafColumns()
  const index = sideColumns.findIndex((item) => item.id === column.id)
  if (index === -1) return {}

  let offset = 0
  for (let i = 0; i < index; i += 1) {
    offset += sideColumns[i].getSize()
  }

  const style: CSSProperties = { position: 'sticky', zIndex: 1 }
  // v9 使用 start / end 语义（RTL 下 start 在右侧），本项目仅 LTR：start → left
  if (pinned === 'start') style.left = offset
  else style.right = offset

  const isBoundary = pinned === 'start' ? index === sideColumns.length - 1 : index === 0
  let separator: string | false | undefined
  if (isBoundary) {
    separator = pinned === 'start' ? edges?.start && START_SEPARATOR : edges?.end && END_SEPARATOR
  }

  return {
    style,
    // 必须不透明，否则横向滚动时下层单元格会透过固定列显示出来
    className: cn(
      'bg-background sticky group-hover:bg-muted group-data-[state=selected]:bg-muted',
      separator,
    ),
  }
}
