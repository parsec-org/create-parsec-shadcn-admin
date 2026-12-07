import { expect, test } from '@playwright/test'

import { login, logout } from './helpers'

test('未登录访问受保护页面跳转登录，登录后回跳来源页', async ({ page }) => {
  await page.goto('/users')

  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('邮箱').fill('admin@example.com')
  await page.getByLabel('密码').fill('123456')
  await page.getByRole('button', { name: '登录', exact: true }).click()

  await expect(page).toHaveURL(/\/users$/)
  await expect(page.getByText('第 1 页 / 共 5 页')).toBeVisible()
})

test('登录成功进入仪表盘并展示统计数据', async ({ page }) => {
  await login(page)

  await expect(page.getByText('总收入')).toBeVisible()
  await expect(page.getByText('收入趋势')).toBeVisible()
})

test('退出登录后回到登录页', async ({ page }) => {
  await login(page)
  await logout(page)

  await expect(page.getByLabel('邮箱')).toBeVisible()
})

test('刷新页面后登录态保持', async ({ page }) => {
  await login(page)
  await page.reload()

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText('总收入')).toBeVisible()
})
