import {
  Bug,
  Construction,
  FileX,
  LayoutDashboard,
  LockKeyhole,
  ServerCrash,
  ServerOff,
  Settings,
  Users,
  UserRound,
  UserX,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/** 图标名 → 组件映射（配置中 icon 字段使用此处的键名） */
export const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  UserRound,
  Settings,
  Bug,
  LockKeyhole,
  UserX,
  FileX,
  ServerCrash,
  ServerOff,
  Construction,
  Wrench,
}

/** 根据配置中的图标名解析图标组件 */
export function resolveIcon(name?: string): LucideIcon | undefined {
  return name ? iconMap[name] : undefined
}
