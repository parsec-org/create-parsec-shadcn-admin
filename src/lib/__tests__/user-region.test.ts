import { describe, expect, it } from 'vitest'

import {
  DEFAULT_CURRENCY,
  formatUserRegion,
  formatUtcOffset,
  getUserRegion,
  resolveCurrency,
} from '@/lib/user-region'

describe('formatUtcOffset', () => {
  it('整点时区输出 UTC±h', () => {
    const date = new Date('2024-06-01T00:00:00Z')
    expect(formatUtcOffset('Asia/Almaty', date)).toBe('UTC+5')
    expect(formatUtcOffset('Europe/Moscow', date)).toBe('UTC+3')
  })

  it('半小时 / 45 分钟偏移保留分钟', () => {
    const date = new Date('2024-06-01T00:00:00Z')
    expect(formatUtcOffset('Asia/Kolkata', date)).toBe('UTC+5:30')
    expect(formatUtcOffset('Asia/Kathmandu', date)).toBe('UTC+5:45')
  })

  it('零偏移统一写为 UTC', () => {
    expect(formatUtcOffset('UTC')).toBe('UTC')
  })

  it('非法时区回退 UTC', () => {
    expect(formatUtcOffset('Not/AZone')).toBe('UTC')
  })
})

describe('resolveCurrency', () => {
  it('按完整时区命中币种', () => {
    expect(resolveCurrency('Asia/Almaty')).toBe('KZT')
    expect(resolveCurrency('Asia/Shanghai')).toBe('CNY')
  })

  it('支持逐级回退到上级时区', () => {
    expect(resolveCurrency('America/Argentina/Buenos_Aires')).toBe('ARS')
  })

  it('未命中映射表时回退默认币种', () => {
    expect(resolveCurrency('Antarctica/Casey')).toBe(DEFAULT_CURRENCY)
  })
})

describe('formatUserRegion', () => {
  it('按「时区 (偏移) · 币种」拼接', () => {
    expect(formatUserRegion('Asia/Almaty', 'UTC+5', 'KZT')).toBe('Asia/Almaty (UTC+5) · KZT')
  })
})

describe('getUserRegion', () => {
  it('返回可直接渲染的完整信息', () => {
    const region = getUserRegion(new Date('2024-06-01T00:00:00Z'))

    expect(region.timeZone).toBeTruthy()
    expect(region.utcOffset).toMatch(/^UTC([+-]\d{1,2}(:\d{2})?)?$/)
    expect(region.currency).toMatch(/^[A-Z]{3}$/)
    expect(region.label).toBe(`${region.timeZone} (${region.utcOffset}) · ${region.currency}`)
  })
})
