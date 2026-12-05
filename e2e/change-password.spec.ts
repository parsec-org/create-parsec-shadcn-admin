import { expect, test } from '@playwright/test'

import { login } from './helpers'

test('登录后通过邮箱验证码修改密码', async ({ page }) => {
  await login(page)
  await page.goto('/change-password')

  await expect(page.getByText('通过邮箱或手机号验证码验证身份后设置新密码')).toBeVisible()

  await page.getByRole('button', { name: '获取验证码' }).click()
  await page.getByLabel('验证码').fill('123456')
  await page.getByLabel('新密码', { exact: true }).fill('newpass123')
  await page.getByLabel('确认新密码').fill('newpass123')
  await page.getByRole('button', { name: '确认修改' }).click()

  await expect(page.getByRole('heading', { name: '密码修改成功' })).toBeVisible()
})
