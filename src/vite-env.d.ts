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
  /** 生产环境错误上报地址（可选） */
  readonly VITE_ERROR_REPORT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
