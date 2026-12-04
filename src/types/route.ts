/** 路由/菜单配置节点 */
export interface AppRoute {
  /** 路由路径（顶层页面 / 布局挂载路径 / 菜单叶子链接，可含查询参数） */
  path?: string
  /** 菜单标题 */
  title?: string
  /** 菜单图标名（对应 lucide 图标，需在 iconMap 中注册） */
  icon?: string
  /** 页面组件名，约定对应 src/pages/<name>/index.tsx */
  component?: string
  /**
   * 布局组件名，约定对应 src/layouts/<name>.tsx。
   * 不配置时默认使用 `auth-layout`；设为 `"false"`（或 false）表示不使用任何布局。
   */
  layout?: string | boolean
  /** 重定向地址（可选） */
  redirect?: string
  /** 是否在菜单中隐藏 */
  hideInMenu?: boolean
  /** 允许访问的角色，多个为「或」关系；为空表示不限制 */
  roles?: string[]
  /** 允许访问的权限码，多个为「且」关系；为空表示不限制 */
  permissions?: string[]
  /** 子路由/子菜单 */
  routes?: AppRoute[]
}
