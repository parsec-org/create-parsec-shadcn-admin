import { useSearchParams } from 'react-router-dom'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const NOTIFY_ITEMS = [
  'settings.notify.email',
  'settings.notify.sms',
  'settings.notify.system',
  'settings.notify.security',
]

export default function SettingsPage() {
  const intl = useIntl()
  // 支持 /settings?tab=xxx 直达选项卡（配合侧边栏子菜单）
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') ?? 'profile'

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>{intl.formatMessage({ id: 'settings.title' })}</CardTitle>
          <CardDescription>{intl.formatMessage({ id: 'settings.description' })}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={tab}
            onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}
          >
            <TabsList>
              <TabsTrigger value="profile">
                {intl.formatMessage({ id: 'settings.tab.profile' })}
              </TabsTrigger>
              <TabsTrigger value="preferences">
                {intl.formatMessage({ id: 'settings.tab.preferences' })}
              </TabsTrigger>
              <TabsTrigger value="notifications">
                {intl.formatMessage({ id: 'settings.tab.notifications' })}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name">{intl.formatMessage({ id: 'settings.name' })}</Label>
                  <Input id="name" defaultValue="Admin" />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">{intl.formatMessage({ id: 'settings.email' })}</Label>
                  <Input id="email" type="email" defaultValue="admin@example.com" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="bio">{intl.formatMessage({ id: 'settings.bio' })}</Label>
                <Input
                  id="bio"
                  placeholder={intl.formatMessage({ id: 'settings.bioPlaceholder' })}
                />
              </div>
              <Button
                onClick={() => toast.success(intl.formatMessage({ id: 'settings.saved.profile' }))}
              >
                {intl.formatMessage({ id: 'common.save' })}
              </Button>
            </TabsContent>

            <TabsContent value="preferences" className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>{intl.formatMessage({ id: 'settings.language' })}</Label>
                  <Select defaultValue="zh-CN">
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={intl.formatMessage({ id: 'settings.languagePlaceholder' })}
                      />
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
                </div>
                <div className="flex flex-col gap-2">
                  <Label>{intl.formatMessage({ id: 'settings.timezone' })}</Label>
                  <Select defaultValue="GMT+8">
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={intl.formatMessage({ id: 'settings.timezonePlaceholder' })}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GMT+8">
                        {intl.formatMessage({ id: 'settings.timezone.gmt8' })}
                      </SelectItem>
                      <SelectItem value="GMT+0">
                        {intl.formatMessage({ id: 'settings.timezone.gmt0' })}
                      </SelectItem>
                      <SelectItem value="GMT-5">
                        {intl.formatMessage({ id: 'settings.timezone.gmtMinus5' })}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={() =>
                  toast.success(intl.formatMessage({ id: 'settings.saved.preferences' }))
                }
              >
                {intl.formatMessage({ id: 'common.saveSettings' })}
              </Button>
            </TabsContent>

            <TabsContent value="notifications" className="mt-4 space-y-4">
              <div className="flex flex-col gap-4">
                {NOTIFY_ITEMS.map((itemKey) => {
                  const label = intl.formatMessage({ id: itemKey })
                  return (
                    <div key={itemKey}>
                      <div className="flex items-center gap-2">
                        <Checkbox id={itemKey} defaultChecked />
                        <Label htmlFor={itemKey} className="font-normal">
                          {label}
                        </Label>
                      </div>
                      <Separator className="mt-4" />
                    </div>
                  )
                })}
              </div>
              <Button
                onClick={() =>
                  toast.success(intl.formatMessage({ id: 'settings.saved.notifications' }))
                }
              >
                {intl.formatMessage({ id: 'common.saveSettings' })}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
