import { ErrorPage } from '@/components/error-page'

/** 500：服务端异常 */
export default function ServerErrorPage() {
  return (
    <ErrorPage
      code="500"
      titleId="errorPage.serverError.title"
      descriptionId="errorPage.serverError.description"
    />
  )
}
