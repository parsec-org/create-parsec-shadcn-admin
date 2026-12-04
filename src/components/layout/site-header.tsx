import { Fragment } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useIntl } from 'react-intl'

import { getBreadcrumbs } from '@/lib/breadcrumb'
import { useUserRegion } from '@/hooks/use-user-region'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

export function SiteHeader() {
  const intl = useIntl()
  const { pathname, search } = useLocation()
  const breadcrumbs = getBreadcrumbs(pathname, search)
  const userRegion = useUserRegion()

  return (
    <header className="bg-background sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1
            return (
              <Fragment key={`${item.title}-${index}`}>
                <BreadcrumbItem>
                  {isLast || !item.url ? (
                    <BreadcrumbPage>{intl.formatMessage({ id: item.title })}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={item.url}>{intl.formatMessage({ id: item.title })}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <Badge
        variant="outline"
        className="text-muted-foreground ml-auto hidden rounded-full px-2.5 font-normal md:inline-flex"
      >
        {userRegion.label}
      </Badge>
    </header>
  )
}
