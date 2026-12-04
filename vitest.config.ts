import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    // 固定为 test，避免宿主环境预设 NODE_ENV=production 时 React 走生产构建（缺少 act）
    env: { NODE_ENV: 'test' },
    // 仅收集 src 下的单测，E2E 由 Playwright 负责
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'mocks/**/*.{test,spec}.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}', 'mocks/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/main.tsx',
        'src/components/ui/**',
        'src/test/**',
        'src/**/__tests__/**',
        'mocks/**/__tests__/**',
      ],
    },
  },
})
