# create-parsec-shadcn-admin

基于 **Vite + React + TypeScript + Tailwind CSS + shadcn/ui** 的中后台快速开发框架，内置权限体系、服务端状态管理、异常兜底、测试与 CI，面向「可直接交付生产」的场景。

## 特性

- **配置化路由与菜单**：一份 `routes.config.json` 同时驱动路由、侧边栏、面包屑，新增页面无需改路由表
- **RBAC 权限体系**：角色 + 权限码双轨，支持路由级、菜单级、按钮级鉴权，无权限自动跳转 403
- **服务端状态规范**：axios 统一封装 + TanStack Query（缓存 / 去重 / 重试 / 失效 / 分页保留）
- **三层异常兜底**：React ErrorBoundary、路由 errorElement、全局 `error` / `unhandledrejection` 上报，生产可配置远端采集
- **完整工程化**：TypeScript strict、ESLint、Prettier、husky + lint-staged + commitlint、Vitest、Playwright、GitHub Actions
- **开箱即用能力**：i18n（中/英）、暗色主题、响应式侧边栏、数据表格、图表、表单校验、Mock 数据
- **Mock 与业务解耦**：基于 axios adapter，业务代码只依赖 `http`，生产构建不会打包 Mock
- **构建产物优化**：按依赖域分包（react / radix / data / i18n / ui），单 chunk 均低于 500 kB
- **端到端测试**：Playwright 覆盖登录、权限拦截、列表搜索分页、详情跳转、退出登录主流程

## 技术栈

| 方向   | 选型                                                |
| ------ | --------------------------------------------------- |
| 构建   | Vite 8、TypeScript 6（strict）                      |
| 框架   | React 19、react-router-dom 7（data router）         |
| UI     | Tailwind CSS 4、shadcn/ui（Radix UI）、lucide-react |
| 数据   | TanStack Query 5、axios、TanStack Table 9           |
| 表单   | react-hook-form + zod                               |
| 图表   | recharts                                            |
| 国际化 | react-intl                                          |
| 反馈   | sonner、nprogress                                   |
| 测试   | Vitest、@testing-library/react、jsdom、Playwright   |
| 质量   | ESLint、Prettier、husky、lint-staged、commitlint    |

## 快速开始

```bash
# 依赖统一使用 pnpm
pnpm install

# 开发（默认开启 Mock，无需后端即可跑通全部页面）
pnpm dev

# 构建 / 预览
pnpm build
pnpm preview
```

### 演示账号

Mock 登录按邮箱前缀分配角色，密码任意 **6 位以上**：

| 邮箱                 | 角色   | 能力                                              |
| -------------------- | ------ | ------------------------------------------------- |
| `admin@example.com`  | 管理员 | 全部页面 + 全部按钮权限                           |
| `editor@example.com` | 编辑   | 仪表盘 / 分析 / 用户列表 / 设置，无删除、新建权限 |
| `guest@example.com`  | 访客   | 仪表盘 / 设置；直接访问用户管理会被拦截到 403     |

## 目录结构

```text
src/
├── api/                 # 接口层：只负责 URL、入参、出参类型
│   ├── auth.ts          #   登录 / 用户信息 / 登出
│   ├── user.ts          #   用户 CRUD
│   └── query-keys.ts    #   Query Key 统一管理
├── components/
│   ├── auth/            # 鉴权组件：RouteGuard、Can（按钮级）
│   ├── layout/          # 侧边栏、顶部栏
│   ├── ui/              # shadcn/ui 基础组件
│   ├── error-boundary.tsx
│   └── route-error.tsx
├── hooks/               # 通用 hooks（主题、移动端判断）
├── i18n/                # 国际化 provider / 文案
├── layouts/             # root-layout（Suspense）、auth-layout（登录守卫 + 骨架）
├── lib/                 # 基础设施：axios、auth、permission、query-client、error-reporter
├── mocks/               # Mock 数据与 axios adapter（仅开发/演示）
├── pages/               # 页面（目录或单文件，路径对应配置中的 component）
├── router/              # 路由构建 + 配置 + 类型
├── store/               # 全局状态：auth（登录态/权限）、theme
├── test/                # 单测环境初始化
└── types/               # 跨层共享类型

e2e/                     # Playwright 端到端测试
docs/                    # 架构与权限文档
```

## 核心约定

### 1. 路由与菜单

唯一数据源：`src/router/routes.config.json`。

```json
{
  "title": "menu.users",
  "icon": "Users",
  "permissions": ["user:view"],
  "routes": [
    { "path": "/users", "component": "users", "permissions": ["user:view"] },
    { "path": "/users/:id", "component": "users/user-detail", "hideInMenu": true }
  ]
}
```

| 字段                    | 说明                                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `path`                  | 路由路径，可携带查询参数（如 `/settings?tab=preferences`）                               |
| `component`             | 页面名，对应 `src/pages/<name>/index.tsx` 或 `src/pages/<name>.tsx`                      |
| `layout`                | 布局名，对应 `src/layouts/<name>.tsx`；默认 `auth-layout`，设为 `"false"` 表示不使用布局 |
| `redirect`              | 重定向目标；`path` 为 `/` 时作为 index 路由                                              |
| `title` / `icon`        | 菜单文案（i18n key）与图标（需在 `lib/icons.ts` 注册）                                   |
| `hideInMenu`            | 不在侧边栏展示（如详情页）                                                               |
| `roles` / `permissions` | 访问控制，见下文权限体系                                                                 |

**新增页面的完整步骤**：

1. 新建 `src/pages/<name>/index.tsx`（默认导出组件）
2. 在 `routes.config.json` 增加节点（如需菜单则补充 `title` / `icon`）
3. 在 `src/lib/icons.ts` 注册新图标（仅菜单图标需要）
4. 在 `src/i18n/locales/{zh-CN,en-US}.ts` 补充菜单文案

### 2. 权限体系

模型：**角色（粗粒度）+ 权限码（细粒度）**，`资源:动作` 命名，支持通配符 `*`。

- 权限码常量与角色映射：`src/lib/permissions.ts`
- 登录态与鉴权方法：`src/store/auth.tsx` 的 `useAuth()`
- 路由级：`src/components/auth/route-guard.tsx`，由 router 自动包裹，无权限跳 `/forbidden`
- 菜单级：`src/lib/route-access.ts` 的 `filterAccessibleRoutes`
- 按钮级：`src/components/auth/can.tsx`

```tsx
import { Can } from '@/components/auth/can'
import { PERMISSIONS } from '@/lib/permissions'

;<Can permission={PERMISSIONS.userDelete}>
  <Button variant="destructive">删除</Button>
</Can>
```

```tsx
const { hasPermission, hasRole } = useAuth()
if (hasPermission([PERMISSIONS.userView, PERMISSIONS.userUpdate])) {
  /* ... */
}
```

> 前端权限仅用于展示层裁剪，**接口鉴权必须由后端保证**。真实项目中 `AuthUser.permissions` 应由后端下发，`ROLE_PERMISSIONS` 只服务于 Mock。

详见 [docs/permissions.md](docs/permissions.md)。

### 3. 数据层规范

请求分两层：`lib/axios.ts` 负责协议与错误，页面只通过 `api/*` + TanStack Query 取数。

- 统一响应结构：`{ code, message, data }`，成功码 `0 / 200`，`http.get<T>` 直接返回 `data`
- 401：清 token → 通知 AuthProvider → 跳登录（并发去重，避免重复跳转）
- 403：跳 `/forbidden`；404 / 5xx / 网络异常：统一 toast；5xx 与网络异常同时上报
- 查询缓存：`src/lib/query-client.ts`（`staleTime: 30s`，4xx 不重试，网络/5xx 重试 2 次）；HTTP 错误的提示与跳转由 axios 拦截器统一负责，query 层只上报非 HTTP 错误，生产环境 5xx 额外跳转错误页
- Query Key：统一在 `api/query-keys.ts` 定义，支持按前缀批量失效

```tsx
const { data, isLoading, isError, refetch } = useQuery({
  queryKey: queryKeys.users.list({ page, pageSize, keyword }),
  queryFn: () => getUsers({ page, pageSize, keyword }),
  placeholderData: keepPreviousData, // 翻页不闪烁
})

const mutation = useMutation({
  mutationFn: (user: User) => deleteUser(user.id),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
})
```

**新增接口步骤**：

1. `src/api/<domain>.ts` 增加函数（纯 `http` 调用 + 类型）
2. `src/api/query-keys.ts` 增加 key
3. 如需 Mock：`src/mocks/handlers.ts` 增加路由
4. 页面使用 `useQuery` / `useMutation`

### 4. 异常兜底

| 层级                | 位置                                | 覆盖场景                         |
| ------------------- | ----------------------------------- | -------------------------------- |
| React ErrorBoundary | `src/components/error-boundary.tsx` | Provider / 路由外渲染异常        |
| 路由 errorElement   | `src/components/route-error.tsx`    | loader / action / 页面渲染异常   |
| 全局监听            | `src/main.tsx`                      | 未捕获 error、unhandledrejection |
| 请求层              | `src/lib/axios.ts`                  | 网络 / 5xx 上报，业务错误 toast  |

所有异常统一经 `src/lib/error-reporter.ts` 上报。

生产环境默认启用零依赖的远端上报（`src/lib/monitoring.ts`）：配置 `VITE_ERROR_REPORT_URL` 后，异常会以 JSON 通过 `sendBeacon`（降级 `fetch keepalive`）投递到自建端点。若使用 Sentry / ARMS，只需替换为：

```ts
import * as Sentry from '@sentry/react'
import { addErrorReporter } from '@/lib/error-reporter'

Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN })
addErrorReporter((error, context) => Sentry.captureException(error, { extra: context }))
```

### 5. Mock 机制

- 本地开发默认启用 `mocks/` 下的 axios adapter，所有接口使用本地 Mock 数据，无需外部后端
- `main.tsx` 启动阶段根据 `VITE_ENABLE_MOCK` 决定是否启用（未配置时开发环境默认开启）
- Mock 数据位于 `mocks/`，`src/api/*` 保持纯净，接真实后端只需关闭开关并配置代理

### 6. 国际化与主题

- 文案：`src/i18n/locales/*`，组件内 `useIntl()`，拦截器等非组件环境使用 `getIntl()`
- 语言持久化 Cookie；新增文案需同时补 `zh-CN` / `en-US`
- 主题：`ThemeProvider`（`src/store/theme.tsx`）统一维护 light / dark / system，写入 Cookie

### 7. 本地联调真实后端

> 默认无需此步骤：本地开发直接使用 `mocks/` 下的数据。仅在需要对接真实后端时执行。

1. `.env.development` 设置 `VITE_ENABLE_MOCK=false`
2. 设置 `VITE_PROXY_TARGET=http://localhost:8080`（`vite.config.ts` 会把 `/api` 转发到该地址）
3. 若接口前缀不是 `/api`，同步修改 `VITE_API_BASE_URL`

### 8. 构建与分包

- `vite.config.ts` 通过 Rolldown `output.codeSplitting` 按依赖域拆包
- 分组：`react-vendor`、`radix-vendor`、`data-vendor`、`i18n-vendor`、`ui-vendor`，页面与图表按路由懒加载
- 目标：任意 chunk < 500 kB，提升首次加载与长期缓存命中率

## 环境变量

| 变量                             | 默认                       | 说明                                     |
| -------------------------------- | -------------------------- | ---------------------------------------- |
| `VITE_API_BASE_URL`              | `/api`                     | 接口前缀                                 |
| `VITE_APP_TITLE`                 | -                          | 应用标题                                 |
| `VITE_APP_STORAGE_PREFIX`        | 空                         | Cookie 键前缀                            |
| `VITE_ENABLE_MOCK`               | 开发 `true` / 生产 `false` | 是否启用 Mock                            |
| `VITE_MOCK_DELAY`                | `300`                      | Mock 延迟（ms）                          |
| `VITE_PROXY_TARGET`              | 空                         | 开发代理目标，配置后 `/api` 转发真实后端 |
| `VITE_ERROR_REPORT_URL`          | 空                         | 生产错误上报地址（POST JSON）            |
| `VITE_API_TRUST_HTTP_STATUS`     | `false`                    | 跳过业务码校验；仅开发环境生效           |
| `VITE_API_GRANT_ALL_PERMISSIONS` | `false`                    | 下发全权限；仅开发环境生效               |
| `VITE_IDLE_TIMEOUT_MINUTES`      | `30`                       | 空闲多久后提醒并自动登出（分钟）         |
| `VITE_AUDIT_REPORT_URL`          | 空                         | 审计日志批量上报地址（POST JSON）        |

模板：`.env.example`；开发与生产默认值见 `.env.development` / `.env.production`。

> 生产构建会在 `vite.config.ts` 中断言 `VITE_ENABLE_MOCK`、`VITE_API_TRUST_HTTP_STATUS`、`VITE_API_GRANT_ALL_PERMISSIONS` 不得为 `true`；即使绕过构建期检查，运行时也会强制忽略后两者。

## 会话与可复用层

- **双令牌会话**：访问令牌 15 分钟、刷新令牌 7 天，均存于 Cookie（生产强制 `secure`）；HTTP 401 时自动调用 `/auth/refresh` 续期，并排队重放并发请求，刷新失败才清理登录态并跳转
- **空闲超时**：`IdleTimeoutGuard` 在 `VITE_IDLE_TIMEOUT_MINUTES` 无操作后提示，15 秒内无响应自动登出，可点击「继续使用」重置
- **列表页抽象**：`DataTable` 统一表格渲染 / 骨架屏 / 空态，`TablePagination` 统一分页，`useUsers` 统一查询与变更；列表页只保留页面编排与列定义
- **请求取消**：所有 API 接受 `AbortSignal`，数据 Hooks 在参数变化或组件卸载时取消在途请求
- **i18n 类型约束**：英文文案以中文 key 集合做 `satisfies` 约束，漏翻在编译期报错；开发期缺失翻译会输出告警
- **契约驱动类型**：`pnpm codegen` 从 `docs/openapi.yaml` 生成 `src/types/api.generated.ts`，登录 / 刷新 / 用户实体直接复用契约类型；CI 会校验生成文件与契约一致
- **多租户与审计**：`AuthUser.tenantId` 由后端下发，axios 自动注入 `X-Tenant-Id`；`lib/audit.ts` 记录登录、登出、写操作与越权访问，满 20 条批量上报，可通过 `setAuditReporter` 接入任意日志平台
- **无障碍静态检查**：ESLint 启用 `jsx-a11y` 推荐规则，伪链接已改为语义化按钮

## 可用脚本

| 命令                                | 说明                      |
| ----------------------------------- | ------------------------- |
| `pnpm dev`                          | 启动开发服务器            |
| `pnpm build`                        | 类型检查 + 生产构建       |
| `pnpm preview`                      | 预览构建产物              |
| `pnpm lint` / `pnpm lint:fix`       | ESLint                    |
| `pnpm format` / `pnpm format:check` | Prettier                  |
| `pnpm typecheck`                    | TypeScript 类型检查       |
| `pnpm codegen`                      | 从 OpenAPI 生成类型       |
| `pnpm test`                         | 运行单元测试              |
| `pnpm test:watch`                   | 监听模式                  |
| `pnpm test:coverage`                | 覆盖率报告（`coverage/`） |
| `pnpm test:e2e`                     | 运行 Playwright E2E 测试  |
| `pnpm test:e2e:ui`                  | Playwright UI 调试模式    |

## 测试

### 单元 / 集成测试（Vitest）

- 环境配置：`vitest.config.ts`、`src/test/setup.ts`（jsdom + Radix 所需 API mock）
- 覆盖范围：权限与路由过滤、Cookie、双令牌与 401 刷新重放、审计与租户上下文、登录态状态机、ErrorBoundary、用户列表页（含查询/错误重试）、Mock 处理器
- 覆盖率设有防回退阈值（Stmts 38 / Branch 30 / Funcs 32 / Lines 39），生成类型文件不计入统计
- 约定：测试文件放在被测模块同级 `__tests__/` 目录

```bash
pnpm test
```

### 端到端测试（Playwright）

- 配置：`playwright.config.ts`，用例位于 `e2e/`
- 自带 Mock 数据，无需后端；自动启动开发服务器（`127.0.0.1:4173`），本地可与已运行 dev server 并存
- 覆盖：未登录跳转与回跳、刷新保持登录、退出登录、角色菜单/路由/按钮权限、关键词搜索、分页、详情跳转
- 4 个项目：Chromium、Firefox、WebKit 桌面端 + Chromium 移动端（`Pixel 7`）；移动端跳过依赖桌面侧边栏的权限用例
- 首次运行需安装全部浏览器：`pnpm exec playwright install --with-deps`

```bash
pnpm test:e2e          # 无头模式
pnpm test:e2e:ui       # UI 调试
```

## CI

`.github/workflows/ci.yml` 包含两个并行 Job：

1. **verify**：`pnpm install --frozen-lockfile` → `lint` → `format:check` → `codegen` 一致性校验 → `typecheck` → `test:coverage` → `build`，上传覆盖率产物
2. **e2e**：安装全部浏览器后执行 `pnpm test:e2e`（4 个项目），失败时上传 Playwright 报告

> 新增依赖后请在本地执行 `pnpm install` 更新 `pnpm-lock.yaml` 并一并提交，否则 CI 的 frozen lockfile 校验会失败。

### 本地质量门禁（husky）

| 钩子         | 执行内容                             | 目的                            |
| ------------ | ------------------------------------ | ------------------------------- |
| `pre-commit` | `typecheck` → `test` → `lint-staged` | 类型 / 单测 / lint 不通过不提交 |

E2E 不放进本地钩子（需要启动 dev server + 浏览器，耗时长且受本机环境影响），统一由 GitHub CI 的 `e2e` Job 执行；提交前跑一次 `pnpm test:e2e` 可提前发现问题。

E2E 通过 `vite --mode e2e` 启动开发服务器，固定加载 `.env.e2e`（强制开启 Mock、关闭 Apifox 联调用的宽松开关），因此用例不依赖外部后端，也不受 `.env.development` / `.env.local` 影响。

## 上线前检查清单

- [x] 联调宽松开关在生产构建中被断言禁止，运行时一律忽略
- [ ] 后端接口路径与统一响应结构对齐（`lib/axios.ts` 的 `SUCCESS_CODES`）
- [ ] 接入真实鉴权：`api/auth.ts` 替换为真实接口，权限码由后端下发；后端需提供 `POST /auth/refresh`（轮换时返回新 `refreshToken`）
- [ ] 配置 `VITE_ERROR_REPORT_URL`，或替换为 Sentry / ARMS（`addErrorReporter`）
- [ ] 配置 `VITE_AUDIT_REPORT_URL` 或注入自定义 `setAuditReporter`；多租户部署时确认后端下发 `tenantId`
- [ ] 修改接口契约后执行 `pnpm codegen` 并提交生成文件
- [ ] 配置接口网关 / 反向代理，确认 401、403 跳转符合预期；容器 `/healthz` 可用于探活
- [ ] 执行 `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build`

## 容器化部署

`Dockerfile` 采用多阶段构建：Node 22 + pnpm 10 产出 `dist`，再由 nginx 提供静态服务。镜像内置 `/healthz` 探活端点；开发与预览环境由 Vite 插件提供同名端点，行为一致。

```bash
docker build -t parsec-admin:latest .
docker run --rm -p 8080:80 parsec-admin:latest
curl http://localhost:8080/healthz   # ok
```

`nginx.conf` 已包含 SPA history 路由回退、带哈希静态资源长期缓存与安全响应头；生产环境仍需把 `/api` 反向代理到真实后端（或在更外层网关完成）。

## 文档

- [架构说明](docs/architecture.md)
- [权限体系](docs/permissions.md)
