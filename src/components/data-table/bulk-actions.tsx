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
          'fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl',
          'transition-all delay-100 duration-300 ease-out hover:scale-105',
          'focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-none',
        )}
      >
        <div
          className={cn(
            'p-2 shadow-xl',
            'rounded-xl border',
            'bg-background/95 supports-backdrop-filter:bg-background/60 backdrop-blur-lg',
            'flex items-center gap-x-2',
          )}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={handleClearSelection}
                className="size-6 rounded-full"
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

          <Separator className="h-5" orientation="vertical" aria-hidden="true" />

          <div className="flex items-center gap-x-1 text-sm" id="bulk-actions-description">
            <Badge
              variant="default"
              className="min-w-8 rounded-lg"
              aria-label={`${selectedCount} selected`}
            >
              {selectedCount}
            </Badge>{' '}
            <span className="hidden sm:inline">{entityName}</span>{' '}
            {intl.formatMessage({ id: 'dataTable.selected' }, { count: selectedCount })}
          </div>

          <Separator className="h-5" orientation="vertical" aria-hidden="true" />

          {children}
        </div>
      </div>
    </>
  )
}
