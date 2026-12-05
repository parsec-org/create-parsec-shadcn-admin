import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const BASE_URL = `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: BASE_URL,
    locale: 'zh-CN',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // E2E 走开发服务器：使用 .env.e2e 强制开启 Mock，避免受 .env.development / .env.local 影响
  webServer: {
    // --mode e2e 加载 .env.e2e（优先级高于 .env.development / .env.local）
    // --host 明确绑定 IPv4，避免 localhost 解析到 ::1 导致健康检查失败
    // --bypass-lock：允许与本地已在运行的 dev server 并存（不同端口）
    command: `pnpm dev --mode e2e --host 127.0.0.1 --port ${PORT} --strictPort --bypass-lock`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
