import { ErrorPage } from '@/components/error-page'

/** 403：已登录但无访问权限 */
export default function ForbiddenPage() {
  return (
    <ErrorPage
      code="403"
      titleId="errorPage.forbidden.title"
      descriptionId="errorPage.forbidden.description"
    />
  )
}
