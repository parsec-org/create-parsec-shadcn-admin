import { useNavigate } from 'react-router-dom'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'

export default function ForbiddenPage() {
  const intl = useIntl()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
      <p className="text-7xl font-bold">403</p>
      <p className="text-muted-foreground text-lg">
        {intl.formatMessage({ id: 'error.forbidden' })}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          {intl.formatMessage({ id: 'common.backPrev' })}
        </Button>
        <Button onClick={() => navigate('/dashboard')}>
          {intl.formatMessage({ id: 'common.backHome' })}
        </Button>
      </div>
    </div>
  )
}
