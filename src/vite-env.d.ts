/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_APP_TITLE?: string
  readonly VITE_APP_STORAGE_PREFIX?: string
  /** 是否启用 axios mock adapter：'true' | 'false' */
  readonly VITE_ENABLE_MOCK?: string
  /** Mock 接口模拟延迟（毫秒） */
  readonly VITE_MOCK_DELAY?: string
  /** 本地联调代理目标（如 http://localhost:8080） */
  readonly VITE_PROXY_TARGET?: string
  /** 是否跳过业务码校验、仅信任 HTTP 状态码：'true' | 'false'（默认 false） */
  readonly VITE_API_TRUST_HTTP_STATUS?: string
  /** 是否忽略后端下发的 permissions、按全权限处理：'true' | 'false'（默认 false） */
  readonly VITE_API_GRANT_ALL_PERMISSIONS?: string
  /** 生产环境错误上报地址（可选） */
  readonly VITE_ERROR_REPORT_URL?: string
  /** 空闲超时分钟数（默认 30，提前提醒后自动登出） */
  readonly VITE_IDLE_TIMEOUT_MINUTES?: string
  /** 审计日志批量上报地址（可选，POST JSON） */
  readonly VITE_AUDIT_REPORT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
