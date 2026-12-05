import { lazy, type ComponentType } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'

import { RouteError } from '@/components/route-error'
import { RouteGuard } from '@/components/auth/route-guard'
import { RootLayout } from '@/layouts/root-layout'
import routesConfig from './routes.config.json'
import type { AppRoute } from './types'

// 页面组件：支持两种组织方式（二选一，component 值为相对 src/pages 的路径）
// 1. 目录结构：src/pages/<name>/index.tsx
// 2. 单文件结构：src/pages/<name>.tsx
const pageModules = import.meta.glob([
  '../pages/**/*.tsx',
  // 排除测试文件，避免被当作页面打包进产物
  '!../pages/**/__tests__/**',
  '!../pages/**/*.test.tsx',
]) as Record<string, () => Promise<{ default: ComponentType }>>

// 布局组件：约定 src/layouts/<name>.tsx（排除被静态导入的 root-layout）
const layoutModules = import.meta.glob([
  '../layouts/*.tsx',
  '!../layouts/root-layout.tsx',
]) as Record<string, () => Promise<{ default: ComponentType }>>

function resolvePage(name: string): ComponentType | null {
  // 优先目录结构，其次单文件结构
  const candidates = [`../pages/${name}/index.tsx`, `../pages/${name}.tsx`]
  const key = candidates.find((k) => k in pageModules)
  if (!key) {
    console.warn(`[router] 未找到页面组件: ${name}`)
    return null
  }
  return lazy(pageModules[key])
}

function resolveLayout(name: string): ComponentType | null {
  const loader = layoutModules[`../layouts/${name}.tsx`]
  if (!loader) {
    console.warn(`[router] 未找到布局组件: ${name}`)
    return null
  }
  return lazy(loader)
}

/** 从 url 提取路由 path（去除查询参数） */
function toRoutePath(url: string) {
  return url.split('?')[0]
}

/** 递归收集路由（叶子页面 + 重定向），返回 react-router 子路由 */
function collectRoutes(routes: AppRoute[]): RouteObject[] {
  const seen = new Set<string>()
  const result: RouteObject[] = []
  let hasIndex = false

  const walk = (items: AppRoute[]) => {
    for (const item of items) {
      if (item.routes) {
        walk(item.routes)
      } else if (item.redirect) {
        // 重定向项：path 为 "/" 时作为布局的 index 路由
        const path = item.path ?? '/'
        const redirect = (
          <RouteGuard route={item}>
            <Navigate to={item.redirect} replace />
          </RouteGuard>
        )
        if (path === '/' || path === '') {
          if (!hasIndex) {
            hasIndex = true
            result.push({ index: true, element: redirect })
          }
        } else {
          result.push({ path: toRoutePath(path), element: redirect })
        }
      } else if (item.path && item.component) {
        const path = toRoutePath(item.path)
        if (seen.has(path)) continue
        seen.add(path)
        const Page = resolvePage(item.component)
        if (Page) {
          result.push({
            path,
            element: (
              <RouteGuard route={item}>
                <Page />
              </RouteGuard>
            ),
          })
        }
      }
    }
  }

  walk(routes)
  return result
}

/** 默认布局：配置中未声明 layout 时使用 */
const DEFAULT_LAYOUT = 'auth-layout'

/**
 * 解析布局名。
 * 未配置时默认 `auth-layout`；`layout: "false"` / `layout: false` 表示不使用布局。
 */
function resolveLayoutName(layout?: string | boolean): string | null {
  if (layout === false || layout === 'false') return null
  if (!layout || layout === true) return DEFAULT_LAYOUT
  return layout
}

/** 根据配置构建根布局的子路由 */
function buildChildren(config: AppRoute[]): RouteObject[] {
  const children: RouteObject[] = []

  // 独立页面（不分组）：默认套用 auth-layout，配置 layout: "false" 时脱离布局
  for (const item of config) {
    if (item.routes || !item.path || !item.component) continue

    const Page = resolvePage(item.component)
    if (!Page) continue

    const layoutName = resolveLayoutName(item.layout)
    const guardedPage = (
      <RouteGuard route={item}>
        <Page />
      </RouteGuard>
    )

    if (!layoutName) {
      children.push({ path: item.path, element: guardedPage })
      continue
    }

    const Layout = resolveLayout(layoutName)
    children.push({
      path: item.path,
      element: Layout ? <Layout /> : undefined,
      errorElement: <RouteError />,
      children: [{ index: true, element: guardedPage }],
    })
  }

  // 分组路由：按布局分桶，用「无 path 的布局路由」挂载子路由。
  // 这样分组的 path 只用于菜单归组，不会成为子路由的父路径，
  // 也就不会出现「绝对子路径 /unauthorized 不以父路径 /errors 开头」的报错。
  const layoutGroups = new Map<string, AppRoute[]>()
  for (const item of config) {
    if (!item.routes) continue

    const layoutName = resolveLayoutName(item.layout)
    if (!layoutName) {
      children.push(...collectRoutes(item.routes))
      continue
    }

    const groups = layoutGroups.get(layoutName) ?? []
    groups.push(item)
    layoutGroups.set(layoutName, groups)
  }

  for (const [layoutName, groups] of layoutGroups) {
    const Layout = resolveLayout(layoutName)
    const layoutChildren: RouteObject[] = []

    for (const group of groups) {
      layoutChildren.push(...collectRoutes(group.routes!))
    }

    children.push({
      // 不设置 path：作为布局路由，子路由各自使用配置中的绝对路径
      element: Layout ? <Layout /> : undefined,
      errorElement: <RouteError />,
      children: layoutChildren,
    })
  }

  // 404 兜底
  const NotFound = resolvePage('not-found')
  if (NotFound) children.push({ path: '*', element: <NotFound /> })

  return children
}

const config = routesConfig as AppRoute[]

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: buildChildren(config),
  },
])
