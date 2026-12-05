import { expect, test } from '@playwright/test'

test('从登录页进入找回密码并提交邮箱', async ({ page }) => {
  await page.goto('/login')

  await page.getByRole('link', { name: '忘记密码？' }).click()
  await expect(page).toHaveURL(/\/forgot-password$/)
  // 等待懒加载页面真正渲染完成，避免首次加载时点击落在未就绪的页面上
  await expect(page.getByRole('heading', { name: '重置密码' })).toBeVisible()

  await page.getByPlaceholder('m@example.com').fill('user@example.com')
  await page.getByRole('button', { name: '发送重置链接' }).click()

  await expect(page.getByText('邮件已发送')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole('link', { name: '返回登录' })).toHaveAttribute('href', '/login')
})
