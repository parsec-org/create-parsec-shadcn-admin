import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useIntl } from 'react-intl'
import { ArrowLeft, CalendarDays, Hash, Mail, ShieldCheck, UserRound } from 'lucide-react'

import { queryKeys } from '@/api/query-keys'
import { getUserById } from '@/api/user'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { AppMain } from '@/components/layout/app-main'

export default function UserDetailPage() {
  const intl = useIntl()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  // 详情走统一查询缓存，返回列表后再次进入可命中缓存
  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: queryKeys.users.detail(id ?? ''),
    queryFn: async () => {
      if (!id) throw new Error('缺少用户 ID')
      return getUserById(id)
    },
    enabled: Boolean(id),
    retry: false,
  })

  if (isLoading) {
    return (
      <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-28" />
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Skeleton className="size-16 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </AppMain>
    )
  }

  if (isError || !user) {
    return (
      <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
        <div className="flex flex-col gap-4">
          <Button variant="ghost" className="w-fit" onClick={() => navigate('/users')}>
            <ArrowLeft />
            {intl.formatMessage({ id: 'userDetail.backToList' })}
          </Button>
          <Card>
            <CardContent className="text-muted-foreground flex flex-col items-center gap-3 py-12">
              <p>{intl.formatMessage({ id: 'userDetail.notFound' })}</p>
              <Button onClick={() => navigate('/users')}>
                {intl.formatMessage({ id: 'userDetail.backToList' })}
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppMain>
    )
  }

  const statusText = intl.formatMessage({ id: `users.status.${user.status}` })
  const roleText = intl.formatMessage({ id: `role.${user.role}`, defaultMessage: user.role })

  return (
    <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-4">
        <div>
          <Button variant="ghost" onClick={() => navigate('/users')}>
            <ArrowLeft />
            {intl.formatMessage({ id: 'userDetail.backToList' })}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{intl.formatMessage({ id: 'userDetail.title' })}</CardTitle>
            <CardDescription>
              {intl.formatMessage({ id: 'userDetail.userId' }, { id: user.id })}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* 概览 */}
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarFallback className="text-xl">{user.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold">{user.name}</span>
                  <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                    {statusText}
                  </Badge>
                </div>
                <span className="text-muted-foreground text-sm">{roleText}</span>
              </div>
            </div>

            <Separator />

            {/* 信息字段 */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3">
                <Mail className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'userDetail.email' })}
                  </span>
                  <span className="text-sm">{user.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <UserRound className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'userDetail.role' })}
                  </span>
                  <span className="text-sm">{roleText}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'userDetail.status' })}
                  </span>
                  <span className="text-sm">{statusText}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'userDetail.createdAt' })}
                  </span>
                  <span className="text-sm">{user.createdAt}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Hash className="text-muted-foreground size-4" />
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs">
                    {intl.formatMessage({ id: 'userDetail.id' })}
                  </span>
                  <span className="text-sm">{user.id}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppMain>
  )
}
