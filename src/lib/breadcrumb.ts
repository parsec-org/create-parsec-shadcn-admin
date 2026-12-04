import routesConfig from '@/router/routes.config.json'
import type { AppRoute } from '@/router/types'

export interface BreadcrumbItem {
  title: string
  /** 有链接的层级可点击跳转（分组层级无链接） */
  url?: string
}

/** 判断配置链接是否与当前路径（含查询参数）匹配 */
function isMatch(url: string, pathname: string, search: string) {
  const [path, query] = url.split('?')
  if ((query ?? '') !== search.replace(/^\?/, '')) return false
  return matchPath(path, pathname)
}

/** 路径匹配，支持参数路由（如 /users/:id 匹配 /users/123） */
function matchPath(pattern: string, pathname: string): boolean {
  const patternSegments = pattern.split('/').filter(Boolean)
  const pathSegments = pathname.split('/').filter(Boolean)
  if (patternSegments.length !== pathSegments.length) return false
  return patternSegments.every((seg, i) => seg.startsWith(':') || seg === pathSegments[i])
}

/** 递归查找子树中第一个叶子链接 */
function findFirstLeafPath(routes: AppRoute[]): string | undefined {
  for (const item of routes) {
    if (item.path) return item.path
    if (item.routes) {
      const found = findFirstLeafPath(item.routes)
      if (found) return found
    }
  }
  return undefined
}

/** 获取分组/布局的跳转目标：优先 redirect 配置，其次第一个叶子 */
function findGroupUrl(routes: AppRoute[]): string | undefined {
  for (const item of routes) {
    if (item.redirect) return item.redirect
  }
  return findFirstLeafPath(routes)
}

/** 在菜单树中递归查找当前路径，返回层级链路 */
function findTrail(
  routes: AppRoute[],
  pathname: string,
  search: string,
  trail: BreadcrumbItem[],
): BreadcrumbItem[] | null {
  for (const item of routes) {
    // 分组层级优先使用 redirect 配置，其次第一个叶子页面
    const url = item.path ?? (item.routes ? findGroupUrl(item.routes) : undefined)
    // 无 title 的节点（如 `{ path: "/", redirect: "/dashboard" }`）不进入面包屑，
    // 否则会带着 undefined 的 title 渲染，导致 intl.formatMessage 抛错
    const next = item.title ? [...trail, { title: item.title, url }] : trail
    if (item.routes) {
      const found = findTrail(item.routes, pathname, search, next)
      if (found) return found
    } else if (item.path && isMatch(item.path, pathname, search)) {
      return next
    }
  }
  return null
}

/**
 * 根据当前路径从路由配置中推导面包屑，
 * 如：平台 > 仪表盘 > 数据概览
 */
export function getBreadcrumbs(pathname: string, search: string): BreadcrumbItem[] {
  const config = routesConfig as AppRoute[]

  for (const group of config) {
    if (!group.routes || !group.title) continue
    const found = findTrail(group.routes, pathname, search, [
      { title: group.title, url: findGroupUrl(group.routes) },
    ])
    if (found) return found
  }

  return []
}
