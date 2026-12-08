import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useScrollEdges } from '../use-scroll-edges'

function Probe() {
  const { ref, edges } = useScrollEdges<HTMLDivElement>()
  return (
    <div ref={ref} data-testid="box">
      <div style={{ width: 300 }} />
      <output data-testid="edges">{`${edges.start}|${edges.end}`}</output>
    </div>
  )
}

function setMetrics(el: HTMLElement, scrollWidth: number, clientWidth: number, scrollLeft: number) {
  Object.defineProperty(el, 'scrollWidth', { value: scrollWidth, configurable: true })
  Object.defineProperty(el, 'clientWidth', { value: clientWidth, configurable: true })
  el.scrollLeft = scrollLeft
}

describe('useScrollEdges', () => {
  it('按滚动位置给出左右两侧是否还有被遮住的内容', () => {
    render(<Probe />)
    const box = screen.getByTestId('box')

    // 未溢出：两侧都为 false
    setMetrics(box, 100, 100, 0)
    fireEvent.scroll(box)
    expect(screen.getByTestId('edges')).toHaveTextContent('false|false')

    // 滚到最左：只有右侧有内容
    setMetrics(box, 300, 100, 0)
    fireEvent.scroll(box)
    expect(screen.getByTestId('edges')).toHaveTextContent('false|true')

    // 滚到中间：两侧都有
    setMetrics(box, 300, 100, 80)
    fireEvent.scroll(box)
    expect(screen.getByTestId('edges')).toHaveTextContent('true|true')

    // 滚到最右：只有左侧有内容
    setMetrics(box, 300, 100, 200)
    fireEvent.scroll(box)
    expect(screen.getByTestId('edges')).toHaveTextContent('true|false')
  })
})
