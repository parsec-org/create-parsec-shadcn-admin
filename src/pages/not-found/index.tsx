import { useNavigate } from 'react-router-dom'
import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  const intl = useIntl()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
      <p className="text-7xl font-bold">404</p>
      <p className="text-muted-foreground text-lg">
        {intl.formatMessage({ id: 'error.notFound' })}
      </p>
      <Button onClick={() => navigate('/dashboard')}>
        {intl.formatMessage({ id: 'common.backHome' })}
      </Button>
    </div>
  )
}
