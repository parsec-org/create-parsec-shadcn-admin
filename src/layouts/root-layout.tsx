import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'

import { PageLoading } from '@/components/page-loading'

export function RootLayout() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  )
}
