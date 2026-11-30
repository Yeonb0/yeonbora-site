// 단계 사이 전환 (2026-11-30 결정) : 장면이 바뀔 때 위치 · 색 · 나타남을 부드럽게 잇는다
// 규칙은 docs/content-rules.md "시각화 · 그림"

// 전환 시간 : 한 단계 시간의 절반쯤 (속도 반영), 너무 짧거나 길지 않게
export function tweenMs(stepMs: number, speed: number): number {
  const Ms = Math.round((stepMs / (speed || 1)) * 0.5)
  return Math.min(480, Math.max(180, Ms))
}

// CSS transition 값 : reduced-motion 이면 전환 없음
export function tween(reduced: boolean, ms: number, Props: string[] = ['transform', 'fill', 'stroke', 'opacity']): string {
  if (reduced) return 'none'
  return Props.map((p) => `${p} ${ms}ms ease-in-out`).join(', ')
}

// 새로 생기는 요소가 나타나는 keyframes : svg 안에 <style> 로 한 번 넣고 class 로 쓴다
export const FadeInClass = 'viz-fade-in'
export const fadeInCss = (ms: number) =>
  `@keyframes ${FadeInClass}{from{opacity:0}to{opacity:1}}.${FadeInClass}{animation:${FadeInClass} ${ms}ms ease-out both}@media (prefers-reduced-motion: reduce){.${FadeInClass}{animation:none}}`
