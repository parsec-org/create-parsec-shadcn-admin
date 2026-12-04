import { expect, test } from '@playwright/test'

import { login } from './helpers'

test.describe('用户管理主流程', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
    await page.goto('/users')
    await expect(page.getByText('共 46 条')).toBeVisible()
  })

  test('关键词搜索仅返回匹配用户', async ({ page }) => {
    await page.getByPlaceholder('搜索姓名 / 邮箱 / 角色...').fill('user1@example.com')
    await page.getByRole('button', { name: '查询' }).click()

    await expect(page.getByText('共 1 条')).toBeVisible()
  })

  test('分页切换与总数展示', async ({ page }) => {
    await expect(page.getByText('1 / 5')).toBeVisible()

    await page.getByRole('button', { name: '下一页' }).click()
    await expect(page.getByText('2 / 5')).toBeVisible()

    await page.getByRole('button', { name: '上一页' }).click()
    await expect(page.getByText('1 / 5')).toBeVisible()
  })

  test('从列表进入用户详情并可返回', async ({ page }) => {
    await page.getByRole('button', { name: '操作' }).first().click()
    await page.getByRole('menuitem', { name: '查看详情' }).click()

    await expect(page).toHaveURL(/\/users\/U\d+$/)
    await expect(page.getByText('用户详情').first()).toBeVisible()

    await page.getByRole('button', { name: '返回列表' }).first().click()
    await expect(page).toHaveURL(/\/users$/)
  })
})
