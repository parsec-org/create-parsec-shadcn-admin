import service from '@/lib/axios'
import { mockAdapter } from './adapter'

let enabled = false

/**
 * 启用 Mock（仅替换 axios adapter，业务代码无感知）。
 * 在 `main.tsx` 启动阶段根据环境变量调用。
 */
export async function enableMocking() {
  if (enabled) return
  service.defaults.adapter = mockAdapter
  enabled = true
  if (import.meta.env.DEV) {
    console.info('[mock] axios mock adapter enabled')
  }
}

export { mockAdapter }
