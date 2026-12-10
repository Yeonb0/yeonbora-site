// 설명 패널 : 몇 번째 단계 · 제목 · 본문 · 달라진 점 + 조작 버튼 (문법 2.4)
import type { ReactNode } from 'react'
import type { FrameText } from './frame'

export function StepPanel(p: { k: number; count: number; text: FrameText; playing: boolean; controls: ReactNode }) {
  return (
    <div className="vg-panel">
      {/* 자동 재생 중에는 단계마다 읽지 않는다 */}
      <div aria-live={p.playing ? 'off' : 'polite'}>
        <div className="vg-count">
          {p.k + 1} / {p.count} 단계
        </div>
        <h3>{p.text.title}</h3>
        <p>{p.text.body}</p>
      </div>
      <div className="vg-changes">
        <h4>달라진 점</h4>
        <ul>
          {p.text.changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      {p.controls}
    </div>
  )
}
