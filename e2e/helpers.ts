import { expect, type Page } from '@playwright/test'

/** 通过登录页完成登录，并等待进入仪表盘 */
export async function login(page: Page, email = 'admin@example.com') {
  await page.goto('/login')
  await page.getByLabel('邮箱').fill(email)
  await page.getByLabel('密码').fill('123456')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
}

/** 从侧边栏用户菜单退出登录 */
export async function logout(page: Page) {
  await page.getByRole('button', { name: /@example\.com/ }).click()
  await page.getByRole('menuitem', { name: '退出登录' }).click()
  const dialog = page.getByRole('alertdialog')
  await dialog.getByRole('button', { name: '退出登录' }).click()
  await expect(page).toHaveURL(/\/login$/)
}
