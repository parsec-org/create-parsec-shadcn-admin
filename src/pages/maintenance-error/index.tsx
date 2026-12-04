import { useIntl } from 'react-intl'

import { Button } from '@/components/ui/button'
import { ErrorPage } from '@/components/error-page'

/** 503：站点维护中，仅提供「了解更多」入口 */
export default function MaintenanceErrorPage() {
  const intl = useIntl()

  return (
    <ErrorPage
      code="503"
      titleId="errorPage.maintenance.title"
      descriptionId="errorPage.maintenance.description"
      actions={
        <Button variant="outline" asChild>
          <a
            href="https://github.com/parsec-org/create-parsec-shadcn-admin#readme"
            target="_blank"
            rel="noreferrer"
          >
            {intl.formatMessage({ id: 'errorPage.learnMore' })}
          </a>
        </Button>
      }
    />
  )
}
