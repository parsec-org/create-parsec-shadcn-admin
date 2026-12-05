/** 多租户请求头：由 axios 拦截器统一注入 */
export const TENANT_HEADER = 'X-Tenant-Id'

let currentTenantId: string | undefined

/** 从登录用户信息同步当前租户 */
export function setTenantId(tenantId?: string) {
  currentTenantId = tenantId
}

/** 读取当前租户 ID（未登录或单租户部署时为 undefined） */
export function getTenantId(): string | undefined {
  return currentTenantId
}

/** 退出登录 / 会话失效时清理租户上下文 */
export function clearTenantId() {
  currentTenantId = undefined
}
