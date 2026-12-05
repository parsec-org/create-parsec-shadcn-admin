import { beforeEach, describe, expect, it } from 'vitest'

import service from '@/lib/axios'
import { clearTenantId, getTenantId, setTenantId, TENANT_HEADER } from '@/lib/tenant'

describe('多租户上下文', () => {
  beforeEach(() => clearTenantId())

  it('租户 ID 可存取与清理', () => {
    expect(getTenantId()).toBeUndefined()
    setTenantId('tenant-1')
    expect(getTenantId()).toBe('tenant-1')
    clearTenantId()
    expect(getTenantId()).toBeUndefined()
  })

  it('请求拦截器注入租户请求头', async () => {
    setTenantId('tenant-1')
    const originalAdapter = service.defaults.adapter
    let seenTenant: unknown

    service.defaults.adapter = async (config) => {
      seenTenant = config.headers?.get?.(TENANT_HEADER)
      return {
        data: { code: 0, message: 'ok', data: null },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        request: {},
      }
    }

    try {
      await service.get('/probe')
      expect(seenTenant).toBe('tenant-1')
    } finally {
      service.defaults.adapter = originalAdapter
    }
  })
})
