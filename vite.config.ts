import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_BASE_URL || '/api'
  const proxyTarget = env.VITE_PROXY_TARGET

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 5173,
      open: false,
      // 配置 VITE_PROXY_TARGET 后，本地请求转发到真实后端（Mock 关闭时使用）
      proxy: proxyTarget
        ? {
            [apiBase]: {
              target: proxyTarget,
              changeOrigin: true,
            },
          }
        : undefined,
    },
    build: {
      // 按依赖域拆包，避免主包过大、提升缓存命中率
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/,
                priority: 30,
              },
              {
                name: 'radix-vendor',
                test: /node_modules[\\/](@radix-ui|radix-ui)[\\/]/,
                priority: 20,
              },
              {
                name: 'data-vendor',
                test: /node_modules[\\/](@tanstack|axios)[\\/]/,
                priority: 20,
              },
              {
                name: 'i18n-vendor',
                test: /node_modules[\\/](react-intl|@formatjs|intl-messageformat)[\\/]/,
                priority: 15,
              },
              {
                name: 'ui-vendor',
                test: /node_modules[\\/](lucide-react|sonner|class-variance-authority|clsx|tailwind-merge)[\\/]/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
  }
})
