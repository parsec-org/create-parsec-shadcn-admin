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
        onError={() => {
          // 缺失翻译时静默处理，避免控制台噪音（可按需改为输出警告）
        }}
      >
        {children}
      </IntlProvider>
    </I18nContext.Provider>
  )
}
