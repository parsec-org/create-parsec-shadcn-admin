/**
 * 当前用户所在时区 / 货币信息。
 * 浏览器未提供用户地区接口，这里基于 Intl API 推断：
 * - 时区与 UTC 偏移取自 Intl.DateTimeFormat 的运行时值（随夏令时自动变化）
 * - 货币取自时区常用币种映射，未命中时回退 DEFAULT_CURRENCY
 */

/** 时区未命中映射表时的兜底货币 */
export const DEFAULT_CURRENCY = 'USD'

/** IANA 时区 → 常用币种（可按业务扩展） */
const CURRENCY_BY_TIME_ZONE: Record<string, string> = {
  // 中亚 / 高加索
  'Asia/Almaty': 'KZT',
  'Asia/Aqtobe': 'KZT',
  'Asia/Atyrau': 'KZT',
  'Asia/Qostanay': 'KZT',
  'Asia/Qyzylorda': 'KZT',
  'Asia/Tashkent': 'UZS',
  'Asia/Bishkek': 'KGS',
  'Asia/Dushanbe': 'TJS',
  'Asia/Ashgabat': 'TMT',
  'Asia/Baku': 'AZN',
  'Asia/Tbilisi': 'GEL',
  'Asia/Yerevan': 'AMD',
  // 东亚 / 东南亚 / 南亚
  'Asia/Shanghai': 'CNY',
  'Asia/Urumqi': 'CNY',
  'Asia/Hong_Kong': 'HKD',
  'Asia/Macau': 'MOP',
  'Asia/Taipei': 'TWD',
  'Asia/Tokyo': 'JPY',
  'Asia/Seoul': 'KRW',
  'Asia/Singapore': 'SGD',
  'Asia/Kuala_Lumpur': 'MYR',
  'Asia/Bangkok': 'THB',
  'Asia/Jakarta': 'IDR',
  'Asia/Manila': 'PHP',
  'Asia/Ho_Chi_Minh': 'VND',
  'Asia/Phnom_Penh': 'KHR',
  'Asia/Yangon': 'MMK',
  'Asia/Kolkata': 'INR',
  'Asia/Karachi': 'PKR',
  'Asia/Dhaka': 'BDT',
  'Asia/Colombo': 'LKR',
  'Asia/Kathmandu': 'NPR',
  'Asia/Kabul': 'AFN',
  // 中东
  'Asia/Dubai': 'AED',
  'Asia/Riyadh': 'SAR',
  'Asia/Qatar': 'QAR',
  'Asia/Kuwait': 'KWD',
  'Asia/Bahrain': 'BHD',
  'Asia/Muscat': 'OMR',
  'Asia/Tehran': 'IRR',
  'Asia/Jerusalem': 'ILS',
  'Asia/Istanbul': 'TRY',
  'Europe/Istanbul': 'TRY',
  // 欧洲
  'Europe/London': 'GBP',
  'Europe/Dublin': 'EUR',
  'Europe/Paris': 'EUR',
  'Europe/Berlin': 'EUR',
  'Europe/Madrid': 'EUR',
  'Europe/Rome': 'EUR',
  'Europe/Amsterdam': 'EUR',
  'Europe/Brussels': 'EUR',
  'Europe/Vienna': 'EUR',
  'Europe/Lisbon': 'EUR',
  'Europe/Helsinki': 'EUR',
  'Europe/Athens': 'EUR',
  'Europe/Bratislava': 'EUR',
  'Europe/Ljubljana': 'EUR',
  'Europe/Zurich': 'CHF',
  'Europe/Stockholm': 'SEK',
  'Europe/Oslo': 'NOK',
  'Europe/Copenhagen': 'DKK',
  'Europe/Warsaw': 'PLN',
  'Europe/Prague': 'CZK',
  'Europe/Budapest': 'HUF',
  'Europe/Bucharest': 'RON',
  'Europe/Sofia': 'BGN',
  'Europe/Belgrade': 'RSD',
  'Europe/Moscow': 'RUB',
  'Europe/Kyiv': 'UAH',
  // 美洲
  'America/New_York': 'USD',
  'America/Chicago': 'USD',
  'America/Denver': 'USD',
  'America/Los_Angeles': 'USD',
  'America/Phoenix': 'USD',
  'America/Anchorage': 'USD',
  'Pacific/Honolulu': 'USD',
  'America/Toronto': 'CAD',
  'America/Vancouver': 'CAD',
  'America/Edmonton': 'CAD',
  'America/Mexico_City': 'MXN',
  'America/Sao_Paulo': 'BRL',
  'America/Argentina': 'ARS',
  'America/Santiago': 'CLP',
  'America/Bogota': 'COP',
  'America/Lima': 'PEN',
  'America/Caracas': 'VES',
  // 非洲 / 大洋洲
  'Africa/Cairo': 'EGP',
  'Africa/Johannesburg': 'ZAR',
  'Africa/Lagos': 'NGN',
  'Africa/Nairobi': 'KES',
  'Africa/Casablanca': 'MAD',
  'Africa/Algiers': 'DZD',
  'Africa/Tunis': 'TND',
  'Australia/Sydney': 'AUD',
  'Australia/Melbourne': 'AUD',
  'Australia/Brisbane': 'AUD',
  'Australia/Perth': 'AUD',
  'Pacific/Auckland': 'NZD',
}

export interface UserRegion {
  /** IANA 时区，如 Asia/Almaty */
  timeZone: string
  /** 当前 UTC 偏移，如 UTC+5 / UTC+5:30 / UTC-3 */
  utcOffset: string
  /** 该时区常用结算币种，如 KZT */
  currency: string
  /** 展示文案：Asia/Almaty (UTC+5) · KZT */
  label: string
}

/** 读取浏览器时区，异常时回退 UTC */
export function getUserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
}

/** 将时区偏移格式化为 UTC+5 / UTC+5:30 / UTC 形式 */
export function formatUtcOffset(timeZone: string, date: Date = new Date()): string {
  let offsetText: string
  try {
    offsetText =
      new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' })
        .formatToParts(date)
        .find((part) => part.type === 'timeZoneName')?.value ?? ''
  } catch {
    return 'UTC'
  }

  const match = /^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/.exec(offsetText)
  if (!match) return 'UTC'

  const [, sign, hoursText, minutesText = '00'] = match
  const hours = Number(hoursText)
  const minutes = Number(minutesText)
  if (hours === 0 && minutes === 0) return 'UTC'

  const suffix = minutes > 0 ? `${hours}:${String(minutes).padStart(2, '0')}` : String(hours)
  return `UTC${sign}${suffix}`
}

/** 按时区查表得到币种，支持逐级回退（America/Argentina/Buenos_Aires → America/Argentina） */
export function resolveCurrency(timeZone: string): string {
  const segments = timeZone.split('/')
  for (let i = segments.length; i > 0; i -= 1) {
    const currency = CURRENCY_BY_TIME_ZONE[segments.slice(0, i).join('/')]
    if (currency) return currency
  }
  return DEFAULT_CURRENCY
}

/** 组装展示文案：Asia/Almaty (UTC+5) · KZT */
export function formatUserRegion(timeZone: string, utcOffset: string, currency: string): string {
  return `${timeZone} (${utcOffset}) · ${currency}`
}

/** 汇总当前用户的时区 / 偏移 / 货币信息 */
export function getUserRegion(date: Date = new Date()): UserRegion {
  const timeZone = getUserTimeZone()
  const utcOffset = formatUtcOffset(timeZone, date)
  const currency = resolveCurrency(timeZone)

  return { timeZone, utcOffset, currency, label: formatUserRegion(timeZone, utcOffset, currency) }
}
