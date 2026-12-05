import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2 } from 'lucide-react'
import { useIntl } from 'react-intl'

import { requestPasswordReset } from '@/api/auth'
import { AuthShell } from '@/components/auth/auth-shell'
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

export default function ForgotPasswordPage() {
  const intl = useIntl()
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, intl.formatMessage({ id: 'forgot.emailRequired' }))
          .pipe(z.email(intl.formatMessage({ id: 'forgot.emailInvalid' }))),
      }),
    [intl],
  )

  type FormValues = z.infer<typeof schema>

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setLoading(true)
    try {
      await requestPasswordReset(values.email)
      setSent(true)
    } catch {
      // 错误提示已由 axios 拦截器统一 toast，此处仅恢复按钮状态
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-5 text-center">
          <CheckCircle2 className="text-primary size-10" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold">
              {intl.formatMessage({ id: 'forgot.success.title' })}
            </h1>
            <p className="text-muted-foreground text-sm text-balance">
              {intl.formatMessage({ id: 'forgot.success.description' })}
            </p>
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link to="/login">{intl.formatMessage({ id: 'forgot.backToLogin' })}</Link>
          </Button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-2xl font-bold">{intl.formatMessage({ id: 'forgot.title' })}</h1>
            <p className="text-muted-foreground text-sm text-balance">
              {intl.formatMessage({ id: 'forgot.subtitle' })}
            </p>
            <p className="text-muted-foreground/80 text-xs">
              {intl.formatMessage({ id: 'forgot.demoHint' })}
            </p>
          </div>

          <div className="grid gap-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{intl.formatMessage({ id: 'forgot.email' })}</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="m@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? intl.formatMessage({ id: 'forgot.submitting' })
                : intl.formatMessage({ id: 'forgot.submit' })}
            </Button>
          </div>

          <div className="text-center text-sm">
            <Link to="/login" className="underline underline-offset-4">
              {intl.formatMessage({ id: 'forgot.backToLogin' })}
            </Link>
          </div>
        </form>
      </Form>
    </AuthShell>
  )
}
