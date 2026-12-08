import { Can } from '@/components/auth/can'
import { AppMain } from '@/components/layout/app-main'
import { Button } from '@/components/ui/button'
import { PERMISSIONS } from '@/lib/permissions'
import { UsersTable } from '@/pages/users/components'
import { useIntl } from 'react-intl'
import { toast } from 'sonner'
import { MailSend, UserRoundPlus } from 'lucide-react'

export default function UsersPage() {
  const intl = useIntl()

  return (
    <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {intl.formatMessage({ id: 'users.title' })}
          </h2>
          <p className="text-muted-foreground">{intl.formatMessage({ id: 'users.description' })}</p>
        </div>
        <Can permission={PERMISSIONS.userCreate}>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.info(intl.formatMessage({ id: 'users.inviteDemo' }))}
            >
              <MailSend />
              {intl.formatMessage({ id: 'users.invite' })}
            </Button>
            <Button
              size="sm"
              onClick={() => toast.info(intl.formatMessage({ id: 'users.createDemo' }))}
            >
              <UserRoundPlus />
              {intl.formatMessage({ id: 'users.create' })}
            </Button>
          </div>
        </Can>
      </div>
      <UsersTable />
    </AppMain>
  )
}
