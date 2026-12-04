import { ErrorPage } from '@/components/error-page'

/** 401：未登录 / 凭据无效 */
export default function UnauthorizedPage() {
  return (
    <ErrorPage
      code="401"
      titleId="errorPage.unauthorized.title"
      descriptionId="errorPage.unauthorized.description"
    />
  )
}
