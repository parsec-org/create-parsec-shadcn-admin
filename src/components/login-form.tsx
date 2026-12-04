import { useMemo, useState } from 'react'
import type { ComponentProps } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useAuth } from '@/store/auth'

function GithubIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

export function LoginForm({ className, ...props }: ComponentProps<'form'>) {
  const intl = useIntl()
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)

  const loginSchema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, intl.formatMessage({ id: 'login.emailRequired' }))
          .pipe(z.email(intl.formatMessage({ id: 'login.emailInvalid' }))),
        password: z
          .string()
          .min(1, intl.formatMessage({ id: 'login.passwordRequired' }))
          .min(6, intl.formatMessage({ id: 'login.passwordMin' })),
      }),
    [intl],
  )

  type LoginFormValues = z.infer<typeof loginSchema>

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true)
    try {
      await login({ email: values.email, password: values.password })
      toast.success(intl.formatMessage({ id: 'login.success' }))
      // 登录后回跳来源页，否则进入仪表盘
      const from = (location.state as { from?: string } | null)?.from
      navigate(from ?? '/dashboard', { replace: true })
    } catch {
      // 错误提示已由 axios 拦截器统一 toast，此处仅恢复按钮状态
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('flex flex-col gap-6', className)}
        {...props}
      >
        {/* 标题区：居中 */}
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">{intl.formatMessage({ id: 'login.title' })}</h1>
          <p className="text-muted-foreground text-sm text-balance">
            {intl.formatMessage({ id: 'login.subtitle' })}
          </p>
          <p className="text-muted-foreground/80 text-xs">
            {intl.formatMessage({ id: 'login.demoHint' })}
          </p>
        </div>

        <div className="grid gap-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{intl.formatMessage({ id: 'login.email' })}</FormLabel>
                <FormControl>
                  <Input placeholder="m@example.com" type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>{intl.formatMessage({ id: 'login.password' })}</FormLabel>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      toast.info(intl.formatMessage({ id: 'login.resetPassword' }))
                    }}
                    className="text-muted-foreground text-sm underline-offset-4 hover:underline"
                  >
                    {intl.formatMessage({ id: 'login.forgot' })}
                  </a>
                </div>
                <FormControl>
                  <Input type="password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? intl.formatMessage({ id: 'login.submitting' })
              : intl.formatMessage({ id: 'login.submit' })}
          </Button>
        </div>

        {/* 分隔线 */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background text-muted-foreground px-2 text-xs">
              {intl.formatMessage({ id: 'login.orContinue' })}
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          type="button"
          className="w-full"
          onClick={() => toast.info(intl.formatMessage({ id: 'login.githubDemo' }))}
        >
          <GithubIcon />
          {intl.formatMessage({ id: 'login.github' })}
        </Button>

        <div className="text-center text-sm">
          {intl.formatMessage({ id: 'login.noAccount' })}{' '}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              toast.info(intl.formatMessage({ id: 'login.registerDemo' }))
            }}
            className="underline underline-offset-4"
          >
            {intl.formatMessage({ id: 'login.register' })}
          </a>
        </div>
      </form>
    </Form>
  )
}
