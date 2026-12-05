# 权限体系

## 模型

采用 **角色 + 权限码** 双轨：

- **角色**：粗粒度分组，用于菜单归类、少量角色维度控制
- **权限码**：细粒度控制，命名 `资源:动作`，例如 `user:delete`

```ts
// src/lib/permissions.ts
export const PERMISSIONS = {
  dashboardView: 'dashboard:view',
  analyticsView: 'analytics:view',
  userView: 'user:view',
  userCreate: 'user:create',
  userUpdate: 'user:update',
  userDelete: 'user:delete',
  settingsView: 'settings:view',
} as const
```

匹配规则：

| 场景                           | 结果                     |
| ------------------------------ | ------------------------ |
| 未声明 `permissions` / `roles` | 放行                     |
| 权限码包含 `*`                 | 放行                     |
| 多个权限码                     | 全部满足才放行（且）     |
| 多个角色                       | 命中任意一个即放行（或） |

## 数据来源

登录后由 `/auth/profile` 返回：

```ts
interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  permissions: string[]
}
```

`ROLE_PERMISSIONS` 仅用于 Mock 演示。生产环境权限由后端根据用户角色计算下发，前端不硬编码映射关系。

## 三层拦截

### 1. 路由级

路由配置中声明 `permissions` / `roles`，router 自动用 `RouteGuard` 包裹页面：

```json
{
  "path": "/users",
  "component": "users",
  "permissions": ["user:view"]
}
```

无权限时重定向 `/forbidden`：

```tsx
// src/components/auth/route-guard.tsx
if (!allowed) return <Navigate to="/forbidden" replace />
```

### 2. 菜单级

侧边栏通过 `filterAccessibleRoutes` 递归过滤，子节点全部不可见的分组会被移除：

```tsx
const menuGroups = filterAccessibleRoutes(config, {
  role: user?.role,
  permissions: user?.permissions,
})
```

### 3. 按钮级

```tsx
import { Can } from '@/components/auth/can'
import { PERMISSIONS } from '@/lib/permissions'

;<Can permission={PERMISSIONS.userCreate}>
  <Button>新建用户</Button>
</Can>
```

或使用 Hook：

```tsx
const { hasPermission, hasRole } = useAuth()

const canEdit = hasPermission([PERMISSIONS.userView, PERMISSIONS.userUpdate])
const isAdmin = hasRole('admin')
```

## 登录态流转

```text
POST /auth/login → token → 写入 Cookie → AuthProvider 更新用户
GET  /auth/profile（刷新页面）→ 恢复用户 / 角色 / 权限
401 → 清 token → 派发 auth:unauthorized → AuthProvider 清空 → 跳登录
退出 → POST /auth/logout → 清 token → 清空 Query 缓存 → 跳登录
```

## 常见问题

**Q：接口 403 和页面 403 有什么区别？**

接口 403 由 axios 拦截器处理（跳转 `/forbidden`）；页面 403 由 `RouteGuard` 根据配置拦截。两者最终都落到 `src/pages/forbidden`。

**Q：如何新增一个权限点？**

1. 后端权限表登记权限码
2. `src/lib/permissions.ts` 增加常量
3. 在路由配置或 `<Can>` 中使用
4. 补充测试用例（`src/lib/__tests__/permissions.test.ts`）

**Q：能否只做前端拦截？**

不能。前端拦截只用于改善体验，任何敏感操作都必须由后端校验 token 与权限码。
