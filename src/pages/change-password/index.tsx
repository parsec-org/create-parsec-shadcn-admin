import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { useIntl } from 'react-intl'

import { changePassword, sendVerificationCode, type VerifyChannel } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/store/auth'

const CODE_COUNTDOWN = 60

function maskEmail(email: string): string {
  const [name, domain] = email.split('@')
  if (!domain) return email
  return `${name.slice(0, 1)}***@${domain}`
}

function maskPhone(phone: string): string {
  if (phone.length < 7) return phone
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`
}

export default function ChangePasswordPage() {
  const intl = useIntl()
  const { user } = useAuth()
  const [channel, setChannel] = useState<VerifyChannel>('email')
  const [countdown, setCountdown] = useState(0)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  const target = channel === 'email' ? (user?.email ?? '') : (user?.phone ?? '')
  const maskedTarget = channel === 'email' ? maskEmail(target) : maskPhone(target)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const schema = useMemo(
    () =>
      z
        .object({
          code: z
            .string()
            .min(1, intl.formatMessage({ id: 'password.codeRequired' }))
            .regex(/^\d{6}$/, intl.formatMessage({ id: 'password.codeInvalid' })),
          newPassword: z
            .string()
            .min(1, intl.formatMessage({ id: 'password.newPasswordRequired' }))
            .min(6, intl.formatMessage({ id: 'password.passwordMin' })),
          confirmPassword: z
            .string()
            .min(1, intl.formatMessage({ id: 'password.confirmRequired' })),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          path: ['confirmPassword'],
          message: intl.formatMessage({ id: 'password.passwordMismatch' }),
        }),
    [intl],
  )

  type FormValues = z.infer<typeof schema>

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: '', newPassword: '', confirmPassword: '' },
  })

  const handleChannelChange = (value: string) => {
    const next = value as VerifyChannel
    setChannel(next)
    setCountdown(0)
    form.setValue('code', '')
    form.clearErrors('code')
  }

  const handleSendCode = async () => {
    setSending(true)
    try {
      await sendVerificationCode(channel)
      toast.success(intl.formatMessage({ id: 'password.codeSent' }))
      setCountdown(CODE_COUNTDOWN)
    } catch {
      // 错误提示已由 axios 拦截器统一处理
    } finally {
      setSending(false)
    }
  }

  const onSubmit = async (values: FormValues) => {
    try {
      await changePassword({
        channel,
        code: values.code,
        newPassword: values.newPassword,
      })
      toast.success(intl.formatMessage({ id: 'password.success' }))
      setDone(true)
    } catch {
      // 错误提示已由 axios 拦截器统一处理
    }
  }

  if (done) {
    return (
      <div className="mx-auto w-full max-w-xl">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <CheckCircle2 className="text-primary size-10" aria-hidden="true" />
            <h2 className="text-lg font-semibold">
              {intl.formatMessage({ id: 'password.success' })}
            </h2>
            <p className="text-muted-foreground text-sm">
              {intl.formatMessage({ id: 'password.securityTip' })}
            </p>
            <Button asChild variant="outline">
              <Link to="/other/settings?tab=account">
                {intl.formatMessage({ id: 'user.account' })}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>{intl.formatMessage({ id: 'password.title' })}</CardTitle>
          <CardDescription>{intl.formatMessage({ id: 'password.description' })}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={channel} onValueChange={handleChannelChange}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">
                {intl.formatMessage({ id: 'password.channel.email' })}
              </TabsTrigger>
              <TabsTrigger value="sms" disabled={!user?.phone}>
                {intl.formatMessage({ id: 'password.channel.sms' })}
              </TabsTrigger>
            </TabsList>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="verify-target">
                    {intl.formatMessage({ id: 'password.target' })}
                  </Label>
                  <Input id="verify-target" value={maskedTarget} readOnly className="bg-muted" />
                </div>

                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{intl.formatMessage({ id: 'password.code' })}</FormLabel>
                      <div className="flex items-center gap-2">
                        <FormControl>
                          <Input inputMode="numeric" maxLength={6} className="flex-1" {...field} />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={sending || countdown > 0 || !target}
                          onClick={() => void handleSendCode()}
                          className="whitespace-nowrap"
                        >
                          {countdown > 0
                            ? intl.formatMessage({ id: 'password.resend' }, { seconds: countdown })
                            : intl.formatMessage({ id: 'password.sendCode' })}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{intl.formatMessage({ id: 'password.newPassword' })}</FormLabel>
                      <FormControl>
                        <Input type="password" autoComplete="new-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {intl.formatMessage({ id: 'password.confirmPassword' })}
                      </FormLabel>
                      <FormControl>
                        <Input type="password" autoComplete="new-password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <p className="text-muted-foreground text-xs">
                  {intl.formatMessage({ id: 'password.securityTip' })}
                </p>
                <Button type="submit" className="w-full">
                  {intl.formatMessage({ id: 'password.submit' })}
                </Button>
              </form>
            </Form>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
