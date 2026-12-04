import NProgress from 'nprogress'

NProgress.configure({
  showSpinner: false,
  minimum: 0.1,
  trickleSpeed: 180,
})

let pending = 0

/** 开始一次加载（支持并发计数） */
export function startProgress() {
  if (pending === 0) {
    NProgress.start()
  }
  pending++
}

/** 结束一次加载 */
export function doneProgress() {
  pending = Math.max(0, pending - 1)
  if (pending === 0) {
    NProgress.done()
  }
}
