import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Image as ImageIcon, Rocket } from 'lucide-react'
import { useIntl } from 'react-intl'

/** 登录 / 找回密码等未登录页面的统一外壳 */
export function AuthShell({ children }: { children: ReactNode }) {
  const intl = useIntl()

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            to="/login"
            aria-label={intl.formatMessage({ id: 'sidebar.brand' })}
            className="focus-visible:outline-ring flex items-center gap-2 rounded-md font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <Rocket className="size-4" />
            </div>
            {intl.formatMessage({ id: 'sidebar.brand' })}
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>

      <div className="bg-muted relative hidden lg:block">
        <div className="absolute inset-0 flex items-center justify-center">
          <ImageIcon className="text-muted-foreground/50 size-16" />
        </div>
      </div>
    </div>
  )
}
