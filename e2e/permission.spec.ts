import { expect, test } from '@playwright/test'

import { login } from './helpers'

test('访客不可见用户管理菜单，直接访问被拦截到 403', async ({ page }) => {
  await login(page, 'guest@example.com')

  await expect(page.getByText('用户管理')).toHaveCount(0)

  await page.goto('/users')
  await expect(page).toHaveURL(/\/forbidden$/)
  await expect(page.getByText('403', { exact: true })).toBeVisible()
})

test('编辑可见用户列表，但没有新建权限', async ({ page }) => {
  await login(page, 'editor@example.com')

  await page.goto('/users')
  await expect(page.getByText('第 1 页 / 共 5 页')).toBeVisible()
  await expect(page.getByRole('button', { name: '添加用户' })).toHaveCount(0)
})

test('管理员拥有新建用户按钮', async ({ page }) => {
  await login(page)

  await page.goto('/users')
  await expect(page.getByRole('button', { name: '添加用户' })).toBeVisible()
})
