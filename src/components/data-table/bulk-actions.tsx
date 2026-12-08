import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { RowData } from '@tanstack/react-table'
import { useIntl } from 'react-intl'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { DataTableTable } from './types'
import * as React from 'react'

type DataTableBulkActionsProps<TData extends RowData> = {
  table: DataTableTable<TData>
  entityName: string
  children: React.ReactNode
}

/** 选中行时底部浮出的批量操作条，支持键盘导航与屏幕阅读器播报 */
export function DataTableBulkActions<TData extends RowData>({
  table,
  entityName,
  children,
}: DataTableBulkActionsProps<TData>): React.ReactNode | null {
  const intl = useIntl()
  const selectedRows = table.getFilteredSelectedRowModel().rows
  const selectedCount = selectedRows.length
  const toolbarRef = useRef<HTMLDivElement>(null)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (selectedCount > 0) {
      const message = intl.formatMessage(
        { id: 'dataTable.bulkAnnouncement' },
        { count: selectedCount, entity: entityName },
      )
      queueMicrotask(() => setAnnouncement(message))
      const timer = setTimeout(() => setAnnouncement(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [selectedCount, entityName, intl])

  const handleClearSelection = () => table.resetRowSelection()

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const buttons = toolbarRef.current?.querySelectorAll('button')
    if (!buttons) return

    const currentIndex = Array.from(buttons).findIndex(
      (button) => button === document.activeElement,
    )
    switch (event.key) {
      case 'ArrowRight': {
        event.preventDefault()
        buttons[(currentIndex + 1) % buttons.length]?.focus()
        break
      }
      case 'ArrowLeft': {
        event.preventDefault()
        buttons[currentIndex === 0 ? buttons.length - 1 : currentIndex - 1]?.focus()
        break
      }
      case 'Home': {
        event.preventDefault()
        buttons[0]?.focus()
        break
      }
      case 'End': {
        event.preventDefault()
        buttons[buttons.length - 1]?.focus()
        break
      }
      case 'Escape': {
        const target = event.target as HTMLElement
        const activeElement = document.activeElement as HTMLElement
        const isFromDropdown =
          target?.closest(
            '[data-slot="dropdown-menu-trigger"], [data-slot="dropdown-menu-content"]',
          ) ||
          activeElement?.closest(
            '[data-slot="dropdown-menu-trigger"], [data-slot="dropdown-menu-content"]',
          )
        if (isFromDropdown) return
        event.preventDefault()
        handleClearSelection()
        break
      }
    }
  }

  if (selectedCount === 0) return null

  return (
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only" role="status">
        {announcement}
      </div>
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label={intl.formatMessage(
          { id: 'dataTable.bulkLabel' },
          { count: selectedCount, entity: entityName },
        )}
        aria-describedby="bulk-actions-description"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className={cn(
          'fixed bottom-6 left-1/2 z-50 -translate-x-1/2',
          // 移动端占满视口（留 1rem 边距），桌面端回到内容宽度，避免被压缩换行
          'w-auto max-w-[calc(100vw-2rem)] sm:w-auto',
          'transition-all delay-100 duration-300 ease-out',
          'focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-none',
        )}
      >
        <div
          className={cn(
            // 胶囊容器：足够的横向内边距 + 不换行，保证移动端也有参考图的舒展比例
            'flex w-full items-center gap-2 rounded-2xl border p-1.5 shadow-xl sm:p-2',
            'bg-background/95 supports-backdrop-filter:bg-background/60 backdrop-blur-lg',
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={handleClearSelection}
                className="size-8 shrink-0 rounded-xl"
                aria-label={intl.formatMessage({ id: 'dataTable.clearSelection' })}
                title={intl.formatMessage({ id: 'dataTable.clearSelection' })}
              >
                <X />
                <span className="sr-only">
                  {intl.formatMessage({ id: 'dataTable.clearSelection' })}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{intl.formatMessage({ id: 'dataTable.clearSelection' })}</p>
            </TooltipContent>
          </Tooltip>

          <Separator
            className="mx-0.5 shrink-0 data-[orientation=vertical]:h-6"
            orientation="vertical"
            aria-hidden="true"
          />

          <div
            className="flex min-w-0 flex-1 items-center gap-1.5 text-sm whitespace-nowrap"
            id="bulk-actions-description"
          >
            <Badge
              variant="default"
              className="h-6 min-w-6 shrink-0 justify-center rounded-full px-1.5 text-xs tabular-nums"
              aria-label={`${selectedCount} selected`}
            >
              {selectedCount}
            </Badge>
            <span className="hidden shrink-0 sm:inline">{entityName}</span>
            <span className="truncate">
              {intl.formatMessage({ id: 'dataTable.selected' }, { count: selectedCount })}
            </span>
          </div>

          <Separator
            className="mx-0.5 shrink-0 data-[orientation=vertical]:h-6"
            orientation="vertical"
            aria-hidden="true"
          />

          <div className="flex shrink-0 items-center gap-1">{children}</div>
        </div>
      </div>
    </>
  )
}
