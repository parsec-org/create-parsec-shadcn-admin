import { expect, test } from '@playwright/test'

import { login } from './helpers'

test.describe('用户管理主流程', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
    await page.goto('/users')
    await expect(page.getByText('第 1 页 / 共 5 页')).toBeVisible()
  })

  test('关键词搜索仅返回匹配用户', async ({ page }) => {
    await page.getByPlaceholder('筛选用户...').fill('citalii_spinka1@example.com')

    await expect(page.getByText('第 1 页 / 共 1 页')).toBeVisible()
  })

  test('分页切换与总数展示', async ({ page }) => {
    await expect(page.getByText('第 1 页 / 共 5 页')).toBeVisible()

    await page.getByRole('button', { name: '下一页' }).click()
    await expect(page.getByText('第 2 页 / 共 5 页')).toBeVisible()

    await page.getByRole('button', { name: '上一页' }).click()
    await expect(page.getByText('第 1 页 / 共 5 页')).toBeVisible()
  })

  test('从列表进入用户详情并可返回', async ({ page }) => {
    await page.getByRole('link', { name: 'citalii.spinka1' }).click()

    await expect(page).toHaveURL(/\/users\/U\d+$/)
    await expect(page.getByText('用户详情').first()).toBeVisible()

    await page.getByRole('button', { name: '返回列表' }).first().click()
    await expect(page).toHaveURL(/\/users$/)
  })

  test('勾选行后显示批量操作条并可清除', async ({ page }) => {
    await page.getByRole('checkbox', { name: '全选本页' }).click()

    const toolbar = page.getByRole('toolbar')
    await expect(toolbar).toBeVisible()
    await toolbar.getByRole('button', { name: '清除选择' }).click()
    await expect(page.getByRole('toolbar')).toHaveCount(0)
  })

  test('状态分面筛选按所选状态过滤', async ({ page }) => {
    await page.getByRole('button', { name: '状态' }).click()
    await page.getByRole('option', { name: /Suspended/ }).click()

    const statusCells = page.locator('tbody tr td:nth-child(6)')
    await expect(statusCells).toHaveCount(10)
    for (const cell of await statusCells.all()) {
      await expect(cell).toHaveText('Suspended')
    }
  })

  test('列头菜单可切换升序排序', async ({ page }) => {
    const originalNames = await page.locator('tbody tr td:nth-child(2) a').allTextContents()

    await page.getByRole('button', { name: '用户名' }).click()
    await page.getByRole('menuitem', { name: '升序' }).click()

    await expect
      .poll(async () => page.locator('tbody tr td:nth-child(2) a').allTextContents())
      .toEqual([...originalNames].sort())
  })

  test('视图菜单可隐藏邮箱列', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, 'View 按钮仅在桌面端显示')

    await page.getByRole('button', { name: '视图' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'email' }).click()

    await expect(page.getByRole('columnheader', { name: '邮箱' })).toHaveCount(0)
    await expect(page.getByRole('columnheader', { name: '用户名' })).toBeVisible()
  })
})
