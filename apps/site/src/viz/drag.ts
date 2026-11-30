// SVG 안 점 끌기 : 화면 좌표 → viewBox 좌표
import type { PointerEvent as ReactPointerEvent } from 'react'

export function svgPoint(e: ReactPointerEvent<Element>): { x: number; y: number } | null {
  const Svg = (e.currentTarget as SVGElement).ownerSVGElement ?? (e.currentTarget as SVGSVGElement)
  const M = Svg.getScreenCTM?.()
  if (!M) return null
  const P = new DOMPoint(e.clientX, e.clientY).matrixTransform(M.inverse())
  return { x: P.x, y: P.y }
}

// 손잡이에 붙일 pointer 처리 : 누르는 동안 onMove 로 viewBox 좌표를 넘긴다
export function dragHandlers(onMove: (x: number, y: number) => void) {
  return {
    onPointerDown: (e: ReactPointerEvent<Element>) => {
      ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
      e.preventDefault()
    },
    onPointerMove: (e: ReactPointerEvent<Element>) => {
      if (!(e.currentTarget as Element).hasPointerCapture(e.pointerId)) return
      const P = svgPoint(e)
      if (P) onMove(P.x, P.y)
    },
    onPointerUp: (e: ReactPointerEvent<Element>) => {
      ;(e.currentTarget as Element).releasePointerCapture(e.pointerId)
    },
  }
}
