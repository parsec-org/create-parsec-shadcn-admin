import { LayoutDashboard, Settings, Users, type LucideIcon, UserRound } from 'lucide-react'

/** 图标名 → 组件映射（配置中 icon 字段使用此处的键名） */
export const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  UserRound,
  Settings,
}

/** 根据配置中的图标名解析图标组件 */
export function resolveIcon(name?: string): LucideIcon | undefined {
  return name ? iconMap[name] : undefined
}
