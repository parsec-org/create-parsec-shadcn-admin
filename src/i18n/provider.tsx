import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { IntlProvider } from 'react-intl'

import { cookie } from '@/lib/cookie'
import { I18nContext, LOCALE_KEY, getInitialLocale, messages, type Locale } from './context'

/** 国际化 Provider：注入语言上下文与 react-intl 的 IntlProvider */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    cookie.set(LOCALE_KEY, next)
    document.documentElement.lang = next
  }, [])

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale])

  return (
    <I18nContext.Provider value={value}>
      <IntlProvider
        locale={locale}
        messages={messages[locale]}
        defaultLocale="zh-CN"
        onError={(error) => {
          // 生产环境静默（react-intl 已有降级文案），开发环境暴露漏翻 key
          if (import.meta.env.DEV) console.warn('[i18n]', error)
        }}
      >
        {children}
      </IntlProvider>
    </I18nContext.Provider>
  )
}
