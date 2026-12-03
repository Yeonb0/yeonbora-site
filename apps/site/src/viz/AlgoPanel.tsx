// 알고리즘 시각화 공용 틀 : 판 · svg · (보조 줄) · 설명 줄 · 단계 조작
import type { Dispatch, ReactNode } from 'react'
import { Bar, Border, Divider, Fg, Panel } from './algoTheme'
import { StepControls } from './StepControls'
import type { StepAction } from './steps'

export function AlgoPanel(p: {
  // svg aria-label
  label: string
  // viewBox
  w: number
  h: number
  // 시각화 고유 style
  css: string
  caption: string
  steps: { k: number; last: number; playing: boolean; dispatch: Dispatch<StepAction> }
  // StepControls accent
  accent: string
  // svg 아래 보조 줄 (위 구분선과 함께)
  row?: ReactNode
  // svg 안쪽
  children: ReactNode
}) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', background: Panel, border: `1px solid ${Border}`, borderRadius: 10, overflow: 'hidden', color: Fg }}>
      <style>{p.css}</style>
      <svg viewBox={`0 0 ${p.w} ${p.h}`} role="img" aria-label={p.label} style={{ display: 'block', width: '100%', height: 'auto', flex: '1 1 auto', minHeight: 160 }}>
        {p.children}
      </svg>
      {p.row && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none', padding: '12px 18px', borderTop: `1px solid ${Divider}` }}>{p.row}</div>
      )}
      <div style={{ flex: 'none', padding: '12px 18px 4px', borderTop: `1px solid ${Divider}`, background: Bar }}>
        {/* 자동 재생 중에는 단계마다 읽지 않는다 */}
        <p aria-live={p.steps.playing ? 'off' : 'polite'} style={{ margin: 0, minHeight: '3em', fontSize: 13.5, lineHeight: 1.5 }}>
          {p.caption}
        </p>
        <StepControls k={p.steps.k} last={p.steps.last} playing={p.steps.playing} dispatch={p.steps.dispatch} accent={p.accent} />
      </div>
    </div>
  )
}
