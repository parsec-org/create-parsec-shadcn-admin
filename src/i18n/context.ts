import { createContext, useContext } from 'react'

import { cookie } from '@/lib/cookie'
import enUS from './locales/en-US'
import zhCN from './locales/zh-CN'

export type Locale = 'zh-CN' | 'en-US'

/** 支持的语言列表 */
export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en-US', label: 'English' },
]

/** 文案键集合：新增 key 时必须同步补齐所有语言，否则编译期报错 */
type MessageKey = keyof typeof zhCN

/** 各语言文案映射 */
export const messages: Record<Locale, Record<MessageKey, string>> = {
  'zh-CN': zhCN,
  'en-US': enUS,
}

/** 语言持久化 Cookie 键 */
export const LOCALE_KEY = 'parsec-admin-locale'

/** 根据 Cookie / 浏览器语言推断初始语言 */
export function getInitialLocale(): Locale {
  const stored = cookie.get(LOCALE_KEY)
  if (stored === 'zh-CN' || stored === 'en-US') return stored
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
}

export interface I18nContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
}

export const I18nContext = createContext<I18nContextValue | null>(null)

/** 读取 / 切换当前语言 */
export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n 必须在 I18nProvider 内使用')
  return ctx
}
