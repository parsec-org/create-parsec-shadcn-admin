import { useCallback, useEffect, useRef } from 'react'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'

import { useAuth } from '@/store/auth'

/** 无操作时长达到该值后弹出提醒；提醒期间仍无操作则自动登出 */
const IDLE_TIMEOUT_MS = Number(import.meta.env.VITE_IDLE_TIMEOUT_MINUTES ?? 30) * 60_000
const WARNING_MS = 15_000
const ACTIVITY_EVENTS = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart', 'wheel'] as const

/** 空闲会话守卫：仅渲染逻辑，不产生 UI；提醒支持「继续使用」重置计时 */
export function IdleTimeoutGuard() {
  const { status, logout } = useAuth()
  const intl = useIntl()
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const reset = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
    if (status !== 'authenticated' || IDLE_TIMEOUT_MS <= 0) return

    idleTimerRef.current = setTimeout(() => {
      const toastId = toast.warning(intl.formatMessage({ id: 'session.idleWarning' }), {
        duration: WARNING_MS,
        action: {
          label: intl.formatMessage({ id: 'session.stay' }),
          onClick: () => {
            if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current)
            reset()
          },
        },
        onAutoClose: () => void logout(),
      })

      logoutTimerRef.current = setTimeout(() => {
        toast.dismiss(toastId)
        void logout()
      }, WARNING_MS)
    }, IDLE_TIMEOUT_MS)
  }, [status, intl, logout])

  useEffect(() => {
    if (status !== 'authenticated') return

    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, reset, { passive: true }))
    reset()

    return () => {
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, reset))
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current)
    }
  }, [status, reset])

  return null
}
