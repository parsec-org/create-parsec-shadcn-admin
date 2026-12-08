import { useCallback, useEffect, useRef, useState } from 'react'

export interface ScrollEdges {
  /** 左侧仍有被遮住的内容（scrollLeft > 0） */
  start: boolean
  /** 右侧仍有被遮住的内容 */
  end: boolean
}

/**
 * 监听横向滚动容器的滚动位置，返回左右两侧是否仍有「被遮住」的内容。
 *
 * 固定列的分隔阴影据此显隐：没有产生横向滚动时两侧都为 false，
 * 固定列与普通列视觉完全一致，只有滚动后才出现分隔线。
 */
export function useScrollEdges<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [edges, setEdges] = useState<ScrollEdges>({ start: false, end: false })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return

    const maxScroll = el.scrollWidth - el.clientWidth
    const next: ScrollEdges = {
      // 1px 容差，规避缩放比例带来的亚像素误差
      start: el.scrollLeft > 1,
      end: maxScroll > 1 && el.scrollLeft < maxScroll - 1,
    }
    setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next))
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return

    measure()
    el.addEventListener('scroll', measure, { passive: true })

    // 容器尺寸变化（窗口缩放）与表格尺寸变化（列显隐、数据增减）都要重新计算
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      if (el.firstElementChild) observer.observe(el.firstElementChild)
      return () => {
        el.removeEventListener('scroll', measure)
        observer.disconnect()
      }
    }

    return () => {
      el.removeEventListener('scroll', measure)
    }
  }, [measure])

  return { ref, edges }
}
