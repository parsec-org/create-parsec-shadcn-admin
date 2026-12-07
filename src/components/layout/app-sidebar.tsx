import { useEffect, useMemo, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Check,
  ChevronRight,
  ChevronsUpDown,
  CreditCard,
  KeyRound,
  Languages,
  LaptopMinimal,
  LifeBuoy,
  LogOut,
  MessageSquareMore,
  Moon,
  Rocket,
  Sparkles,
  Sun,
  UserRound,
  type LucideIcon,
  ArrowUpRight,
} from 'lucide-react'
import { toast } from 'sonner'
import { useIntl } from 'react-intl'

import { useTheme } from '@/hooks/use-theme'
import { LOCALES, useI18n } from '@/i18n/context'
import { resolveIcon } from '@/lib/icons'
import { filterAccessibleRoutes } from '@/lib/route-access'
import routesConfig from '@/router/routes.config.json'
import type { AppRoute } from '@/router/types'
import { useAuth } from '@/store/auth'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

const config = routesConfig as AppRoute[]

/**
 * 菜单标题 key → 配置中的路径。
 * 用户菜单等位置的跳转统一从此处取路径，避免把路由写死在组件里。
 */
const ROUTE_PATHS = (() => {
  const paths = new Map<string, string>()
  const walk = (items: AppRoute[]) => {
    for (const item of items) {
      if (item.title && item.path) paths.set(item.title, item.path)
      if (item.routes) walk(item.routes)
    }
  }
  walk(config)
  return paths
})()

const navSecondary: { titleKey: string; icon: LucideIcon; href?: string }[] = [
  { titleKey: 'sidebar.shadcn', icon: LifeBuoy, href: 'https://ui.shadcn.com/' },
  {
    titleKey: 'sidebar.feedback',
    icon: MessageSquareMore,
    // 意见反馈：新窗口打开 GitHub Issues
    href: 'https://github.com/parsec-org/create-parsec-shadcn-admin/issues',
  },
]

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const location = useLocation()
  const navigate = useNavigate()
  const intl = useIntl()
  const { locale, setLocale } = useI18n()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { user, logout } = useAuth()
  const { state, isMobile } = useSidebar()
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})
  const [logoutOpen, setLogoutOpen] = useState(false)

  // 桌面端折叠成图标时，子菜单会被 sidebar 样式隐藏，需改用右侧浮层展示
  const isCollapsed = state === 'collapsed' && !isMobile

  // 当前打开的浮层（折叠态下一级菜单），用于在浮层展开时隐藏 tooltip
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  // 展开侧边栏后浮层被卸载，重置状态避免再次折叠时自动弹出
  useEffect(() => {
    if (!isCollapsed) setOpenMenu(null)
  }, [isCollapsed])

  // 布局分组（含子菜单的顶层项），按当前用户权限过滤菜单
  const menuGroups = useMemo(
    () =>
      filterAccessibleRoutes(config, {
        role: user?.role,
        permissions: user?.permissions,
      }).filter((item) => item.routes && item.title),
    [user?.role, user?.permissions],
  )

  const displayName = user?.name ?? 'Admin'
  const displayEmail = user?.email ?? ''
  const avatarText = user?.name?.slice(0, 1) ?? 'AD'
  const roleLabel = user
    ? intl.formatMessage({ id: `role.${user.role}`, defaultMessage: user.role })
    : ''

  /** 跳转到路由配置中对应标题的页面；未配置时退化为提示信息 */
  const goToRoute = (titleKey: string) => {
    const path = ROUTE_PATHS.get(titleKey)
    if (path) {
      navigate(path)
      return
    }
    toast.info(intl.formatMessage({ id: titleKey }))
  }

  /** 确认退出登录 */
  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  /** 判断链接（含查询参数）是否激活 */
  const isPathActive = (url: string) => {
    const [path, query] = url.split('?')
    // 查询参数需精确匹配
    if ((query ?? '') !== location.search.replace(/^\?/, '')) return false
    // 路径：精确匹配，或作为父路径前缀匹配（如 /users 匹配 /users/123）
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  /** 递归渲染菜单项 */
  const renderItems = (items: AppRoute[]): ReactNode =>
    items.map((item) => {
      // 重定向配置项不展示在菜单中
      if (item.redirect) return null

      // 有子菜单：可折叠
      if (item.routes && item.routes.length > 0) {
        const label = intl.formatMessage({ id: item.title! })
        const Icon = resolveIcon(item.icon)
        const subItems = item.routes.filter(
          (sub) => !sub.redirect && !sub.hideInMenu && sub.title && sub.path,
        )
        const hasActiveChild = item.routes.some((sub) => sub.path && isPathActive(sub.path))

        // 折叠态：侧边栏只剩图标，用右侧浮层替代被隐藏的子菜单
        if (isCollapsed && subItems.length > 0) {
          return (
            <SidebarMenuItem key={item.title}>
              <DropdownMenu
                open={openMenu === item.title}
                onOpenChange={(open) => setOpenMenu(open ? item.title! : null)}
              >
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    isActive={hasActiveChild}
                    // 悬停显示名称；浮层打开时隐藏，避免与菜单内容重叠
                    tooltip={{ children: label, hidden: openMenu === item.title }}
                  >
                    {Icon ? <Icon /> : null}
                    <span>{label}</span>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" sideOffset={8} className="w-52">
                  <DropdownMenuLabel>{label}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {subItems.map((sub) => {
                    const SubIcon = resolveIcon(sub.icon)
                    return (
                      <DropdownMenuItem key={sub.title} asChild>
                        <NavLink
                          to={sub.path!}
                          data-active={isPathActive(sub.path!)}
                          className="data-[active=true]:bg-accent data-[active=true]:text-accent-foreground"
                        >
                          {SubIcon ? <SubIcon /> : null}
                          {intl.formatMessage({ id: sub.title! })}
                        </NavLink>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          )
        }

        return (
          <Collapsible
            key={item.title}
            asChild
            className="group/collapsible"
            open={openItems[item.title!] ?? item.routes.some((sub) => isPathActive(sub.path!))}
            onOpenChange={(open) => setOpenItems((prev) => ({ ...prev, [item.title!]: open }))}
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton tooltip={label}>
                  {Icon ? <Icon /> : null}
                  <span>{label}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {subItems.map((sub) => {
                    const SubIcon = resolveIcon(sub.icon)
                    return (
                      <SidebarMenuSubItem key={sub.title}>
                        <SidebarMenuSubButton asChild isActive={isPathActive(sub.path!)}>
                          <NavLink to={sub.path!}>
                            {SubIcon ? <SubIcon /> : null}
                            <span>{intl.formatMessage({ id: sub.title! })}</span>
                          </NavLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    )
                  })}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        )
      }

      // 叶子菜单：直接链接
      if (item.path && item.title && !item.hideInMenu) {
        const Icon = resolveIcon(item.icon)
        return (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              isActive={isPathActive(item.path)}
              tooltip={intl.formatMessage({ id: item.title! })}
            >
              <NavLink to={item.path}>
                {Icon ? <Icon /> : null}
                <span>{intl.formatMessage({ id: item.title! })}</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      }

      return null
    })

  return (
    <Sidebar collapsible="icon" {...props}>
      {/* 品牌标识 */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <Rocket className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {intl.formatMessage({ id: 'sidebar.brand' })}
                </span>
                <span className="truncate text-xs">
                  {intl.formatMessage({ id: 'sidebar.edition' })}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {menuGroups.map((group) => {
          const GroupIcon = resolveIcon(group.icon)
          return (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel className="gap-2">
                {GroupIcon ? <GroupIcon /> : null}
                {intl.formatMessage({ id: group.title! })}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderItems(group.routes!)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>

      <SidebarFooter>
        <SidebarGroupLabel>Help</SidebarGroupLabel>
        {/* 次级导航 */}
        <SidebarMenu>
          {navSecondary.map((item) => {
            const label = intl.formatMessage({ id: item.titleKey })
            return (
              <SidebarMenuItem key={item.titleKey}>
                {item.href ? (
                  <SidebarMenuButton asChild tooltip={label}>
                    <a href={item.href} target="_blank" rel="noreferrer">
                      <item.icon />
                      <span>{label}</span>
                      <ArrowUpRight className="text-muted-foreground ml-auto size-4" />
                    </a>
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton tooltip={label} onClick={() => toast.info(label)}>
                    <item.icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>

        {/* 用户信息 */}
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground focus-visible:ring-0"
                >
                  <Avatar className="size-8 rounded-lg">
                    {user?.avatar ? (
                      <AvatarImage src={user.avatar} alt={displayName} className="rounded-lg" />
                    ) : null}
                    <AvatarFallback className="rounded-lg">{avatarText}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{displayName}</span>
                    <span className="truncate text-xs">{displayEmail}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 rounded-lg"
                side={isMobile ? 'bottom' : 'right'}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="size-8 rounded-lg">
                      {user?.avatar ? (
                        <AvatarImage src={user.avatar} alt={displayName} className="rounded-lg" />
                      ) : null}
                      <AvatarFallback className="rounded-lg">{avatarText}</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{displayName}</span>
                      <span className="truncate text-xs">
                        {displayEmail}
                        {roleLabel ? ` · ${roleLabel}` : ''}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => toast.info(intl.formatMessage({ id: 'user.upgrade' }))}
                >
                  <Sparkles />
                  {intl.formatMessage({ id: 'user.upgrade' })}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => goToRoute('menu.account')}>
                  <UserRound />
                  {intl.formatMessage({ id: 'user.account' })}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/change-password')}>
                  <KeyRound />
                  {intl.formatMessage({ id: 'password.title' })}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => toast.info(intl.formatMessage({ id: 'user.billing' }))}
                >
                  <CreditCard />
                  {intl.formatMessage({ id: 'user.billing' })}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => goToRoute('menu.notifications')}>
                  <Bell />
                  {intl.formatMessage({ id: 'user.notifications' })}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="flex items-center gap-2">
                    {resolvedTheme === 'dark' ? (
                      <Moon className="text-muted-foreground size-4" />
                    ) : (
                      <Sun className="text-muted-foreground size-4" />
                    )}
                    {intl.formatMessage({ id: 'user.theme' })}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setTheme('light')}>
                      <Sun />
                      {intl.formatMessage({ id: 'theme.light' })}
                      {theme === 'light' && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme('dark')}>
                      <Moon />
                      {intl.formatMessage({ id: 'theme.dark' })}
                      {theme === 'dark' && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme('system')}>
                      <LaptopMinimal />
                      {intl.formatMessage({ id: 'theme.system' })}
                      {theme === 'system' && <Check className="ml-auto" />}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="flex items-center gap-2">
                    <Languages className="text-muted-foreground size-4" />
                    {intl.formatMessage({ id: 'user.language' })}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {LOCALES.map((item) => (
                      <DropdownMenuItem key={item.value} onClick={() => setLocale(item.value)}>
                        {item.label}
                        {locale === item.value && <Check className="ml-auto" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => setLogoutOpen(true)}>
                  <LogOut />
                  {intl.formatMessage({ id: 'user.logout' })}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      {/* 退出登录确认弹窗 */}
      <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{intl.formatMessage({ id: 'logout.title' })}</AlertDialogTitle>
            <AlertDialogDescription>
              {intl.formatMessage({ id: 'logout.description' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{intl.formatMessage({ id: 'logout.cancel' })}</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: 'destructive' })}
              onClick={handleLogout}
            >
              {intl.formatMessage({ id: 'logout.confirm' })}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 点击侧边栏边缘可折叠 */}
      <SidebarRail />
    </Sidebar>
  )
}
