import { useMemo } from 'react'

import { getUserRegion, type UserRegion } from '@/lib/user-region'

/** 当前用户所在时区 / 币种信息（基于浏览器环境推断，仅在挂载时计算一次） */
export function useUserRegion(): UserRegion {
  return useMemo(() => getUserRegion(), [])
}
