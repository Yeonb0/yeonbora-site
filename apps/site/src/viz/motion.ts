import { useEffect, useRef, useState } from 'react'
// 단계 사이 전환 (2026-11-30 결정) : 장면이 바뀔 때 위치 · 색 · 나타남을 부드럽게 잇는다
// 규칙은 docs/content-rules.md "시각화 · 그림"

// 전환 시간 : 한 단계 시간의 절반쯤 (속도 반영), 너무 짧거나 길지 않게
export function tweenMs(stepMs: number, speed: number): number {
  const Ms = Math.round((stepMs / (speed || 1)) * 0.5)
  return Math.min(480, Math.max(180, Ms))
}

// 시각화 문법 (2026-12-10) : 버튼 · 키보드로 한 단계 넘길 때의 전환 시간 (ms), 자동 재생은 tweenMs
export const ManualMs = 220

// 곡선 (Base.astro 의 --ease-* 와 같은 뜻, 작업대에는 Base 가 없어 값을 직접 둔다)
// 나타남 · 사라짐 : 강한 ease-out (처음부터 바로 반응)
export const EaseOut = 'cubic-bezier(0.23, 1, 0.32, 1)'
// 단계 사이 미끄러짐 · 색 : easeInOutCubic. 180 ~ 480ms 에서는 (0.77, 0, 0.175, 1) 이 출발에서 머뭇거려 보여 한 단계 약하게
// algoTheme 의 Ease.color 와 같은 값
export const EaseInOut = 'cubic-bezier(0.65, 0, 0.35, 1)'

// CSS transition 값 : reduced-motion 이면 전환 없음. opacity 는 ease-out, 나머지 (위치 · 색) 는 in-out
export function tween(reduced: boolean, ms: number, Props: string[] = ['transform', 'fill', 'stroke', 'opacity']): string {
  if (reduced) return 'none'
  return Props.map((p) => `${p} ${ms}ms ${p === 'opacity' ? EaseOut : EaseInOut}`).join(', ')
}

// 새로 생기는 요소가 나타나는 keyframes : svg 안에 <style> 로 한 번 넣고 class 로 쓴다
export const FadeInClass = 'viz-fade-in'
export const fadeInCss = (ms: number) =>
  `@keyframes ${FadeInClass}{from{opacity:0}to{opacity:1}}.${FadeInClass}{animation:${FadeInClass} ${ms}ms ${EaseOut} both}@media (prefers-reduced-motion: reduce){.${FadeInClass}{animation:none}}`

// 장면이 바뀔 때마다 0 → 1 로 가는 진행도 (requestAnimationFrame)
// 한 칸 앞으로 갈 때만 움직이고, 뒤로 · 건너뛰기 · reduced 면 바로 1
export function useSceneTime(k: number, ms: number, reduced: boolean): number {
  const [T, setT] = useState(1)
  const Prev = useRef(k)
  useEffect(() => {
    const Forward = k === Prev.current + 1 || (k === 0 && Prev.current !== 0)
    Prev.current = k
    if (reduced || !Forward) {
      setT(1)
      return
    }
    setT(0)
    let Raf = 0
    const T0 = performance.now()
    const tick = (now: number) => {
      const V = Math.min(1, (now - T0) / ms)
      setT(V)
      if (V < 1) Raf = requestAnimationFrame(tick)
    }
    Raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(Raf)
  }, [k, ms, reduced])
  return T
}

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
// 끝에서 천천히 멈추는 곡선
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3
// 천천히 출발해 천천히 멈추는 곡선 (자리 바꾸기처럼 화면 안에서 움직일 때)
export const easeInOut = (x: number) => {
  const V = clamp01(x)
  return V < 0.5 ? 4 * V ** 3 : 1 - (-2 * V + 2) ** 3 / 2
}
