import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useIntl } from 'react-intl'
import { Bell, Monitor, Palette, UserRound, Wallet, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Questionnaire,
  QuestionnaireItem,
  QuestionnaireItemContent,
  QuestionnaireItemDescription,
  QuestionnaireItemTitle,
  QuestionnaireOption,
} from '@/components/ui/questionnaire'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTheme, type Theme } from '@/hooks/use-theme'
import { useAuth } from '@/store/auth'
import { AppMain } from '@/components/layout/app-main.tsx'

/** 左侧导航项：value 同时作为 URL 的 ?tab= 参数 */
const TAB_ITEMS: { value: string; labelKey: string; descKey: string; icon: LucideIcon }[] = [
  {
    value: 'profile',
    labelKey: 'settings.tab.profile',
    descKey: 'settings.desc.profile',
    icon: UserRound,
  },
  {
    value: 'account',
    labelKey: 'settings.tab.account',
    descKey: 'settings.desc.account',
    icon: Wallet,
  },
  {
    value: 'appearance',
    labelKey: 'settings.tab.appearance',
    descKey: 'settings.desc.appearance',
    icon: Palette,
  },
  {
    value: 'notifications',
    labelKey: 'settings.tab.notifications',
    descKey: 'settings.desc.notifications',
    icon: Bell,
  },
  {
    value: 'display',
    labelKey: 'settings.tab.display',
    descKey: 'settings.desc.display',
    icon: Monitor,
  },
]

/** 邮件通知选项：默认值对齐设计稿（社交、安全默认开启） */
const EMAIL_ITEMS = [
  {
    key: 'communication',
    labelKey: 'settings.notify.communication',
    descKey: 'settings.notify.communicationDesc',
    defaultChecked: false,
  },
  {
    key: 'marketing',
    labelKey: 'settings.notify.marketing',
    descKey: 'settings.notify.marketingDesc',
    defaultChecked: false,
  },
  {
    key: 'social',
    labelKey: 'settings.notify.social',
    descKey: 'settings.notify.socialDesc',
    defaultChecked: true,
  },
  {
    key: 'security',
    labelKey: 'settings.notify.security',
    descKey: 'settings.notify.securityDesc',
    defaultChecked: true,
  },
]

const TIMEZONES = [
  { value: 'GMT+8', labelKey: 'settings.timezone.gmt8' },
  { value: 'GMT+0', labelKey: 'settings.timezone.gmt0' },
  { value: 'GMT-5', labelKey: 'settings.timezone.gmtMinus5' },
]

const PAGE_SIZES = ['10', '25', '50']

/** 表单字段：标签 + 控件 + 辅助说明 */
function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string
  hint?: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  )
}

/** 分区标题 + 说明 */
function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  )
}

/** 表单项容器：统一宽度与纵向间距 */
function FieldGroup({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-md flex-col gap-5">{children}</div>
}

export default function SettingsPage() {
  const intl = useIntl()
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  // 支持 /settings?tab=xxx 直达选项卡（配合侧边栏子菜单）；未知值回落到首个分区
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') ?? 'profile'
  const tab = TAB_ITEMS.some((item) => item.value === rawTab) ? rawTab : 'profile'

  const [compact, setCompact] = useState(false)
  const [pageSize, setPageSize] = useState('10')
  const [emailPrefs, setEmailPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(EMAIL_ITEMS.map((item) => [item.key, item.defaultChecked])),
  )
  const [mobileNotify, setMobileNotify] = useState(false)

  const saved = () => toast.success(intl.formatMessage({ id: 'settings.saved' }))

  return (
    <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-6">
        {/* 页面标题 */}
        <div className="flex flex-col gap-1 border-b pb-4">
          <h1 className="text-2xl font-bold tracking-tight">
            {intl.formatMessage({ id: 'settings.title' })}
          </h1>
          <p className="text-muted-foreground text-sm">
            {intl.formatMessage({ id: 'settings.description' })}
          </p>
        </div>

        <Tabs
          value={tab}
          orientation="vertical"
          onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}
          className="flex flex-col gap-6 md:flex-row md:gap-10"
        >
          {/* 左侧导航 */}
          <TabsList className="h-auto w-full flex-col items-stretch justify-start gap-1 rounded-none bg-transparent p-0 md:w-44">
            {TAB_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className="text-muted-foreground data-[state=active]:bg-muted data-[state=active]:text-foreground hover:bg-muted/60 focus-visible:ring-ring/40 h-auto flex-none justify-start gap-2 rounded-md border-0 px-3 py-2 font-medium shadow-none transition-colors focus-visible:border-transparent focus-visible:ring-2 focus-visible:outline-none data-[state=active]:shadow-none"
                >
                  <Icon className="size-4" />
                  {intl.formatMessage({ id: item.labelKey })}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {/* 右侧内容 */}
          <div className="min-w-0 flex-1">
            <TabsContent value="profile" className="flex flex-col gap-6">
              <SectionHeading
                title={intl.formatMessage({ id: 'settings.tab.profile' })}
                description={intl.formatMessage({ id: 'settings.desc.profile' })}
              />
              <Separator />
              <FieldGroup>
                <div className="flex items-center gap-4">
                  <Avatar className="size-16">
                    {user?.avatar ? <AvatarImage src={user.avatar} alt={user.name} /> : null}
                    <AvatarFallback className="text-lg">
                      {user?.name?.slice(0, 2) ?? 'AD'}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(intl.formatMessage({ id: 'settings.changeAvatar' }))}
                  >
                    {intl.formatMessage({ id: 'settings.changeAvatar' })}
                  </Button>
                </div>
                <Field
                  label={intl.formatMessage({ id: 'settings.name' })}
                  hint={intl.formatMessage({ id: 'settings.nameHint' })}
                  htmlFor="profile-name"
                >
                  <Input id="profile-name" defaultValue={user?.name ?? ''} />
                </Field>
                <Field
                  label={intl.formatMessage({ id: 'settings.email' })}
                  hint={intl.formatMessage({ id: 'settings.emailHint' })}
                  htmlFor="profile-email"
                >
                  <Input id="profile-email" type="email" defaultValue={user?.email ?? ''} />
                </Field>
                <Field
                  label={intl.formatMessage({ id: 'password.title' })}
                  hint={intl.formatMessage({ id: 'password.description' })}
                >
                  <Button asChild variant="outline" className="w-fit">
                    <Link to="/change-password">
                      {intl.formatMessage({ id: 'password.title' })}
                    </Link>
                  </Button>
                </Field>
                <Field label={intl.formatMessage({ id: 'settings.bio' })} htmlFor="profile-bio">
                  <Input
                    id="profile-bio"
                    placeholder={intl.formatMessage({ id: 'settings.bioPlaceholder' })}
                  />
                </Field>
                <div>
                  <Button onClick={saved}>{intl.formatMessage({ id: 'common.save' })}</Button>
                </div>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="account" className="flex flex-col gap-6">
              <SectionHeading
                title={intl.formatMessage({ id: 'settings.tab.account' })}
                description={intl.formatMessage({ id: 'settings.desc.account' })}
              />
              <Separator />
              <FieldGroup>
                <Field
                  label={intl.formatMessage({ id: 'settings.name' })}
                  hint={intl.formatMessage({ id: 'settings.nameHint' })}
                  htmlFor="account-name"
                >
                  <Input id="account-name" defaultValue={user?.name ?? ''} />
                </Field>
                <Field
                  label={intl.formatMessage({ id: 'settings.birthdate' })}
                  hint={intl.formatMessage({ id: 'settings.birthdateHint' })}
                  htmlFor="account-birthdate"
                >
                  <Input id="account-birthdate" type="date" className="w-56" />
                </Field>
                <Field
                  label={intl.formatMessage({ id: 'settings.language' })}
                  hint={intl.formatMessage({ id: 'settings.languageHint' })}
                >
                  <Select defaultValue={intl.locale}>
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zh-CN">
                        {intl.formatMessage({ id: 'locale.zh-CN' })}
                      </SelectItem>
                      <SelectItem value="en-US">
                        {intl.formatMessage({ id: 'locale.en-US' })}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <div>
                  <Button onClick={saved}>
                    {intl.formatMessage({ id: 'settings.save.account' })}
                  </Button>
                </div>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="appearance" className="flex flex-col gap-6">
              <SectionHeading
                title={intl.formatMessage({ id: 'settings.tab.appearance' })}
                description={intl.formatMessage({ id: 'settings.desc.appearance' })}
              />
              <Separator />
              <FieldGroup>
                <Field
                  label={intl.formatMessage({ id: 'settings.theme' })}
                  hint={intl.formatMessage({ id: 'settings.themeHint' })}
                >
                  <Select value={theme} onValueChange={(value) => setTheme(value as Theme)}>
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">
                        {intl.formatMessage({ id: 'theme.light' })}
                      </SelectItem>
                      <SelectItem value="dark">
                        {intl.formatMessage({ id: 'theme.dark' })}
                      </SelectItem>
                      <SelectItem value="system">
                        {intl.formatMessage({ id: 'theme.system' })}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="appearance-compact"
                      checked={compact}
                      onCheckedChange={(checked) => setCompact(checked === true)}
                    />
                    <Label htmlFor="appearance-compact" className="text-sm font-medium">
                      {intl.formatMessage({ id: 'settings.compact' })}
                    </Label>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'settings.compactHint' })}
                  </p>
                </div>
                <div>
                  <Button onClick={saved}>{intl.formatMessage({ id: 'common.save' })}</Button>
                </div>
              </FieldGroup>
            </TabsContent>

            <TabsContent value="notifications" className="flex flex-col gap-6">
              <SectionHeading
                title={intl.formatMessage({ id: 'settings.notify.heading' })}
                description={intl.formatMessage({ id: 'settings.desc.notifications' })}
              />
              <Separator />
              <div className="flex w-full max-w-2xl flex-col gap-6">
                <Questionnaire>
                  {EMAIL_ITEMS.map((item) => (
                    <QuestionnaireItem key={item.key}>
                      <QuestionnaireItemContent>
                        <QuestionnaireItemTitle>
                          {intl.formatMessage({ id: item.labelKey })}
                        </QuestionnaireItemTitle>
                        <QuestionnaireItemDescription>
                          {intl.formatMessage({ id: item.descKey })}
                        </QuestionnaireItemDescription>
                      </QuestionnaireItemContent>
                      <Switch
                        aria-label={intl.formatMessage({ id: item.labelKey })}
                        checked={emailPrefs[item.key]}
                        onCheckedChange={(checked) =>
                          setEmailPrefs((prev) => ({ ...prev, [item.key]: checked }))
                        }
                      />
                    </QuestionnaireItem>
                  ))}
                </Questionnaire>

                <QuestionnaireOption>
                  <Checkbox
                    id="notify-mobile"
                    className="mt-0.5"
                    checked={mobileNotify}
                    onCheckedChange={(checked) => setMobileNotify(checked === true)}
                  />
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="notify-mobile" className="text-sm font-medium">
                      {intl.formatMessage({ id: 'settings.notify.mobile' })}
                    </Label>
                    <p className="text-muted-foreground text-sm">
                      {intl.formatMessage(
                        { id: 'settings.notify.mobileDesc' },
                        {
                          link: (
                            <button
                              type="button"
                              className="underline underline-offset-4"
                              onClick={() =>
                                toast.info(intl.formatMessage({ id: 'settings.notify.mobileLink' }))
                              }
                            >
                              {intl.formatMessage({ id: 'settings.notify.mobileLink' })}
                            </button>
                          ),
                        },
                      )}
                    </p>
                  </div>
                </QuestionnaireOption>

                <div>
                  <Button onClick={saved}>{intl.formatMessage({ id: 'common.save' })}</Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="display" className="flex flex-col gap-6">
              <SectionHeading
                title={intl.formatMessage({ id: 'settings.tab.display' })}
                description={intl.formatMessage({ id: 'settings.desc.display' })}
              />
              <Separator />
              <FieldGroup>
                <Field
                  label={intl.formatMessage({ id: 'settings.timezone' })}
                  hint={intl.formatMessage({ id: 'settings.timezoneHint' })}
                >
                  <Select defaultValue="GMT+8">
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {intl.formatMessage({ id: item.labelKey })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field
                  label={intl.formatMessage({ id: 'settings.pageSize' })}
                  hint={intl.formatMessage({ id: 'settings.pageSizeHint' })}
                >
                  <Select value={pageSize} onValueChange={setPageSize}>
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZES.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <div>
                  <Button onClick={saved}>{intl.formatMessage({ id: 'common.save' })}</Button>
                </div>
              </FieldGroup>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </AppMain>
  )
}
