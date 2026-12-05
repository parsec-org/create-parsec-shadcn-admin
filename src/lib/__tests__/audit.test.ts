import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  clearAuditEvents,
  flushAudit,
  getAuditEvents,
  recordAudit,
  setAuditReporter,
} from '@/lib/audit'

describe('审计日志', () => {
  beforeEach(() => {
    clearAuditEvents()
    setAuditReporter(null)
  })

  it('记录事件时自动生成 id 与时间戳', () => {
    const event = recordAudit({
      type: 'login',
      action: 'auth.login',
      status: 'success',
      actor: { id: 'U-admin', name: '管理员', role: 'admin' },
    })

    expect(event.id).toBeTruthy()
    expect(event.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(getAuditEvents()).toHaveLength(1)
  })

  it('达到批量阈值时自动上报并清空缓冲', () => {
    const reporter = vi.fn()
    setAuditReporter(reporter)

    for (let i = 0; i < 20; i += 1) {
      recordAudit({ type: 'request', action: `GET /probe-${i}`, status: 'success' })
    }

    expect(reporter).toHaveBeenCalledTimes(1)
    expect(reporter.mock.calls[0][0]).toHaveLength(20)
    expect(getAuditEvents()).toHaveLength(0)
  })

  it('手动 flush 上报剩余事件', () => {
    const reporter = vi.fn()
    setAuditReporter(reporter)
    recordAudit({ type: 'logout', action: 'auth.logout', status: 'success' })

    flushAudit()

    expect(reporter).toHaveBeenCalledTimes(1)
    expect(getAuditEvents()).toHaveLength(0)
  })

  it('持续写入时缓冲会被批量消费，不会无限增长', () => {
    // FLUSH_SIZE(20) 小于 MAX_EVENTS(200)，因此每满 20 条即上报清空
    for (let i = 0; i < 250; i += 1) {
      recordAudit({ type: 'request', action: `GET /probe-${i}`, status: 'success' })
    }

    expect(getAuditEvents().length).toBeLessThan(20)
  })
})
