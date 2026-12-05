/** 审计事件类型 */
export type AuditEventType = 'login' | 'logout' | 'request' | 'permission-denied' | 'tenant-switch'

/** 审计事件：记录「谁 / 何时 / 做了什么 / 结果」 */
export interface AuditEvent {
  id: string
  type: AuditEventType
  action: string
  status: 'success' | 'failure'
  actor?: {
    id?: string
    name?: string
    role?: string
    tenantId?: string
  }
  target?: string
  metadata?: Record<string, unknown>
  timestamp: string
}

export type AuditEventInput = Omit<AuditEvent, 'id' | 'timestamp'>

/** 内存中最多保留的事件数，避免长期运行导致无限增长 */
const MAX_EVENTS = 200
/** 达到该数量后触发批量上报 */
const FLUSH_SIZE = 20
const REPORT_URL = import.meta.env.VITE_AUDIT_REPORT_URL

const events: AuditEvent[] = []
let reporter: ((batch: AuditEvent[]) => void) | null = null

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function defaultReporter(batch: AuditEvent[]) {
  if (!REPORT_URL || !import.meta.env.PROD) return
  void fetch(REPORT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(batch),
    keepalive: true,
  }).catch(() => {
    // 审计上报失败不影响主流程
  })
}

/** 注入自定义上报器（如 Sentry / 日志平台），不传则使用默认 fetch 上报 */
export function setAuditReporter(next: ((batch: AuditEvent[]) => void) | null) {
  reporter = next ?? defaultReporter
}

/** 写入一条审计事件 */
export function recordAudit(input: AuditEventInput): AuditEvent {
  const event: AuditEvent = {
    ...input,
    id: createId(),
    timestamp: new Date().toISOString(),
  }
  events.push(event)
  if (events.length > MAX_EVENTS) events.shift()
  if (events.length >= FLUSH_SIZE) flushAudit()
  return event
}

/** 读取当前缓冲的审计事件（只读，便于调试面板或测试断言） */
export function getAuditEvents(): readonly AuditEvent[] {
  return events
}

/** 清空内存缓冲 */
export function clearAuditEvents() {
  events.length = 0
}

/** 批量上报并清空缓冲 */
export function flushAudit() {
  if (events.length === 0) return
  const batch = events.splice(0)
  try {
    ;(reporter ?? defaultReporter)(batch)
  } catch {
    // 上报器异常不应影响业务
  }
}
