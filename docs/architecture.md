# 架构说明

## 分层

```text
┌─────────────────────────────────────────────┐
│ pages / layouts                             │  业务页面与骨架
├─────────────────────────────────────────────┤
│ components（auth / layout / ui）             │  通用组件与鉴权组件
├─────────────────────────────────────────────┤
│ store（auth / theme）                        │  全局客户端状态
│ hooks                                        │  通用逻辑复用
├─────────────────────────────────────────────┤
│ api（http 调用 + 类型）                       │  接口定义
│ mocks（仅开发环境）                           │  接口 Mock
├─────────────────────────────────────────────┤
│ lib（axios / query-client / permission …）    │  基础设施
├─────────────────────────────────────────────┤
│ router（配置化路由构建）                      │  路由与访问控制
└─────────────────────────────────────────────┘
```

依赖方向自上而下，`lib` 不依赖 `pages` / `components`。唯一的运行时反向依赖是 axios 拦截器内的 `import('@/router')`（动态导入，避免循环依赖）。

## 启动流程

1. `main.tsx` 注册全局异常监听、初始化生产错误上报（`lib/monitoring.ts`），按 `VITE_ENABLE_MOCK` 启用 Mock adapter
2. 渲染 `App`：`QueryClientProvider → I18nProvider → ThemeProvider → AuthProvider → TooltipProvider → ErrorBoundary → RouterProvider`
3. `RootLayout` 提供 Suspense；`AuthLayout` 根据登录态渲染页面骨架或重定向登录页
4. `AuthProvider` 若发现本地 token，调用 `/auth/profile` 恢复用户、角色与权限码

## 请求链路

```text
页面 useQuery
  → api/user.ts
    → lib/axios http.get
      → 请求拦截器（注入 token、开始进度条）
        → adapter（开发期命中 mocks，否则真实请求）
      → 响应拦截器（业务码 / HTTP 错误 / 401 清理 / 5xx 上报 / 进度条）
    → 返回 data
  → Query 缓存（key 见 api/query-keys.ts）
```

约定：

- `api/*` 只描述接口，不做状态管理
- 页面不直接使用 axios
- 变更操作使用 `useMutation` + `invalidateQueries`
- 4xx 不重试，网络/5xx 重试 2 次；4xx 视为业务失败不触发上报

## 权限链路

```text
后端 /auth/profile
  → AuthUser { role, permissions[] }
    → AuthProvider（内存态）
      ├─ RouteGuard：路由级（roles + permissions）
      ├─ filterAccessibleRoutes：菜单级
      └─ <Can> / useAuth().hasPermission：按钮级
```

- 权限码为 `资源:动作`，多权限码之间为「且」关系；角色为「或」关系
- `*` 视为拥有全部权限
- 无权限访问路由统一跳转 `/forbidden`
- 前端拦截仅影响展示，接口鉴权由后端保证

## 异常链路

```text
渲染异常 → ErrorBoundary（全局）
路由异常 → errorElement（RouteError）
未捕获异常 → window error / unhandledrejection
请求异常 → 响应拦截器（toast + 5xx 上报）
            ↓
     lib/error-reporter → Console（开发）
                        → lib/monitoring（生产，VITE_ERROR_REPORT_URL，sendBeacon）
                        → Sentry / ARMS（按需替换 addErrorReporter）
```

## 构建与分包

`vite.config.ts` 使用 Rolldown 的 `output.codeSplitting.groups` 按依赖域拆分：

| 分组           | 内容                                         |
| -------------- | -------------------------------------------- |
| `react-vendor` | react / react-dom / scheduler / react-router |
| `radix-vendor` | @radix-ui 系列                               |
| `data-vendor`  | @tanstack/*、axios                           |
| `i18n-vendor`  | react-intl / @formatjs                       |
| `ui-vendor`    | lucide-react、sonner 等通用 UI 依赖          |

页面、布局与图表（recharts）仍按路由懒加载；Mock 模块仅在构建时 `VITE_ENABLE_MOCK=true` 的情况下进入产物。

## 本地联调

- `VITE_ENABLE_MOCK=false` 关闭 Mock
- `VITE_PROXY_TARGET=http://localhost:8080` 时，`vite.config.ts` 会把 `VITE_API_BASE_URL`（默认 `/api`）代理到真实后端
- 生产环境由网关 / Nginx 承担同样的转发职责

## 扩展点

| 需求         | 扩展位置                                                                 |
| ------------ | ------------------------------------------------------------------------ |
| 新增页面     | `src/pages` + `routes.config.json`                                       |
| 新增接口     | `src/api` + `query-keys`（+ `mocks/handlers`）                           |
| 新增权限码   | `src/lib/permissions.ts` + 后端权限表                                    |
| 新增语言     | `src/i18n/locales` + `i18n/context.ts` 的 `LOCALES`                      |
| 替换错误上报 | `src/lib/monitoring.ts` 或 `main.tsx` 的 `addErrorReporter`              |
| 接入真实后端 | 关闭 `VITE_ENABLE_MOCK`，配置 `VITE_API_BASE_URL` 与 `VITE_PROXY_TARGET` |
| 调整分包策略 | `vite.config.ts` 的 `build.rolldownOptions.output.codeSplitting.groups`  |
