import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

import { doneProgress, startProgress } from '@/lib/progress'

/** 路由懒加载时的占位组件，挂载/卸载期间驱动顶部进度条 */
export function PageLoading() {
  useEffect(() => {
    startProgress()
    return () => doneProgress()
  }, [])

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2 className="text-muted-foreground size-6 animate-spin" />
    </div>
  )
}
