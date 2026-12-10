// 시각화 판 : HUD · 무대 · 설명 패널 · 타임라인 배치 + 키보드 (← → Space) (문법 2.4 · 2.6)
import type { CSSProperties, Dispatch, ReactNode } from 'react'
import { Grammar } from '../algoTheme'
import { Icon } from '../StepControls'
import type { StepAction } from '../steps'
import { GrammarCss } from './css'
import type { FrameText } from './frame'
import { Hud } from './Hud'
import { StepPanel } from './StepPanel'
import { Timeline } from './Timeline'

type KeyLike = { key: string; target: EventTarget | null; preventDefault: () => void }

// 버튼 위 Space 는 버튼이 처리한다 (두 번 바뀌지 않게)
export function boardKeyDown(e: KeyLike, dispatch: Dispatch<StepAction>) {
  const OnButton = typeof (e.target as Element | null)?.closest === 'function' && !!(e.target as Element).closest('button')
  if (e.key === 'ArrowRight') dispatch({ type: 'next' })
  else if (e.key === 'ArrowLeft') dispatch({ type: 'prev' })
  else if (e.key === ' ' && !OnButton) dispatch({ type: 'toggle' })
  else return
  e.preventDefault()
}

const Vars = {
  '--vg-bg': Grammar.bg,
  '--vg-fg': Grammar.fg,
  '--vg-dim': Grammar.dim,
  '--vg-line': Grammar.line,
  '--vg-primary': Grammar.primary,
  '--vg-point': Grammar.point,
  '--vg-on-point': Grammar.onPoint,
  '--vg-surface': Grammar.surface,
  '--vg-grid': Grammar.grid,
  '--vg-shadow': Grammar.shadow,
}

function CtlBtn({ label, path, onClick, disabled, play }: { label: string; path: string; onClick: () => void; disabled?: boolean; play?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={play ? 'play' : undefined}>
      <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" style={{ width: 20, height: 20 }}>
        <path d={path} fill="currentColor" />
      </svg>
    </button>
  )
}

export function Board(p: {
  // 판 aria-label
  label: string
  frames: FrameText[]
  k: number
  playing: boolean
  dispatch: Dispatch<StepAction>
  // 전환 시간 (ms), 0 이면 바로 바뀜
  ms: number
  stage: ReactNode
}) {
  const Last = p.frames.length - 1
  const F = p.frames[p.k]
  const D = p.dispatch
  return (
    <div className="vg-board" tabIndex={0} aria-label={`${p.label}, 왼쪽 오른쪽 화살표로 단계 이동, 스페이스로 재생`} onKeyDown={(e) => boardKeyDown(e, D)} style={{ ...Vars, '--vg-ms': `${p.ms}ms` } as CSSProperties}>
      <style>{GrammarCss}</style>
      <div className="vg-grid">
        <Hud items={F.hud} />
        {p.stage}
        <StepPanel
          k={p.k}
          count={p.frames.length}
          text={F}
          playing={p.playing}
          controls={
            <div className="vg-ctl">
              <CtlBtn label="이전" path={Icon.prev} disabled={p.k <= 0} onClick={() => D({ type: 'prev' })} />
              <CtlBtn label={p.playing ? '일시정지' : '재생'} path={p.playing ? Icon.pause : Icon.play} play onClick={() => D({ type: 'toggle' })} />
              <CtlBtn label="다음" path={Icon.next} disabled={p.k >= Last} onClick={() => D({ type: 'next' })} />
              <span className="vg-keys" aria-hidden="true">
                <kbd>←</kbd> <kbd>→</kbd> <kbd>Space</kbd>
              </span>
            </div>
          }
        />
        <Timeline names={p.frames.map((f) => f.name)} k={p.k} onPick={(i) => D({ type: 'goto', k: i })} />
      </div>
    </div>
  )
}
