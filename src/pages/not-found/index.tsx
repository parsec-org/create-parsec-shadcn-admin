import { ErrorPage } from '@/components/error-page'

/** 404：页面不存在，同时作为未匹配路由的兜底页 */
export default function NotFoundPage() {
  return (
    <ErrorPage
      code="404"
      titleId="errorPage.notFound.title"
      descriptionId="errorPage.notFound.description"
    />
  )
}
