import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // 某些终端 / IDE 会预置 NODE_ENV=production。dev server 若沿用它，
  // 依赖预构建会把 react 解析成生产版本（react-jsx-dev-runtime.production.js 没有 jsxDEV），
  // 而源码仍按 dev 转换，于是报「_jsxDEV is not a function」/「Cannot read properties of null」。
  // 因此启动 dev / preview 时固定为 development。
  if (command === 'serve' && process.env.NODE_ENV === 'production') {
    process.env.NODE_ENV = 'development'
  }

  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_BASE_URL || '/api'
  const proxyTarget = env.VITE_PROXY_TARGET

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
      // pnpm 的软链接结构下，若某个依赖自带了另一份 React，
      // 会出现「两份 React 实例 → hooks dispatcher 为 null」的问题，这里强制去重
      dedupe: ['react', 'react-dom'],
    },
    server: {
      port: 5173,
      open: false,
      // 配置 VITE_PROXY_TARGET 后，本地请求转发到真实后端（Mock 关闭时使用）
      // 注意：Vite 代理会把 target 的 pathname 与请求路径直接拼接（prependPath 默认开启），
      // 因此需要剥掉 VITE_API_BASE_URL 前缀，避免转发成 <target>/api/xxx 而 404。
      // 若真实后端的接口确实挂在 /api 下，删除下面的 rewrite 即可。
      proxy: proxyTarget
        ? {
            [apiBase]: {
              target: proxyTarget,
              changeOrigin: true,
              rewrite: (requestPath) =>
                requestPath.startsWith(apiBase)
                  ? requestPath.slice(apiBase.length) || '/'
                  : requestPath,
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
