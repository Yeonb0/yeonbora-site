// 무대 폭 재기 : 폭 그대로 그려 360 px 화면에서도 글자가 줄어들지 않게 한다
import { useEffect, useRef, useState, type RefObject } from 'react'

// 폭을 재기 전 (서버 렌더 · 첫 렌더) 에 쓸 폭
export const FallbackWidth = 640

export function useWidth<T extends HTMLElement>(fallback = FallbackWidth): [RefObject<T | null>, number] {
  const Ref = useRef<T>(null)
  const [W, setW] = useState(fallback)
  useEffect(() => {
    const El = Ref.current
    if (!El || typeof ResizeObserver !== 'function') return
    const Ro = new ResizeObserver((Entries) => {
      const V = Math.round(Entries[0]?.contentRect.width ?? 0)
      if (V > 0) setW(V)
    })
    Ro.observe(El)
    return () => Ro.disconnect()
  }, [])
  return [Ref, W]
}
