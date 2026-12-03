// 매개 변수 탐색 : 길이를 정해 가능 여부를 판정하고, 참 / 거짓 경계로 좁힌다
import { useMemo } from 'react'
import { AlgoPanel } from '../AlgoPanel'
import { Accent, cellLook, color, CurStroke, Ease, Faint, HoldMs, Idle, Muted, rgba, StepMs, type CellKind } from '../algoTheme'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { caption, frames, type Frame } from './param'

export const Logs = [9, 7, 4]
export const Need = 6
export const Max = 9

const W = 680
const H = 300
// 통나무 : 한 단위 52px 가로 막대
const Unit = 52
const BarX = (W - Max * Unit) / 2
const BarH = 26
const BarY = (j: number) => 40 + j * 38
const CutH = 36
// 아래 수직선 칸
const Cell = 50
const Gap = 6
const X0 = (W - (Max * Cell + (Max - 1) * Gap)) / 2
const CellY = 202
const colX = (i: number) => X0 + i * (Cell + Gap)

// 색 · 크기 · 자리 이동 · 금 나타남 · 파동
const Css = `
.ps-cell{transition:fill .5s ${Ease.color},stroke .5s ${Ease.color},opacity .5s ${Ease.color},transform .55s ${Ease.pop};transform-box:fill-box;transform-origin:center}
.ps-num{transition:fill .5s ${Ease.color},opacity .5s ${Ease.color}}
.ps-piece{transition:transform .55s ${Ease.color},width .55s ${Ease.color},opacity .4s ${Ease.color},fill .5s ${Ease.color}}
.ps-cut{transition:transform .55s ${Ease.color},opacity .4s ${Ease.color}}
.ps-cut rect{transition:transform .5s ${Ease.rise};transform-box:fill-box;transform-origin:center}
.ps-ring{animation:ps-ring 1.1s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ps-ring{from{opacity:.7;transform:scale(1)}to{opacity:0;transform:scale(1.7)}}
@media (prefers-reduced-motion:reduce){.ps-cell,.ps-num,.ps-piece,.ps-cut,.ps-cut rect{transition:none}.ps-ring{animation:none;opacity:0}}
`

type Labels = { logs: string; line: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { logs: L.logs ?? '', line: L.line ?? '' }
}

// k 단계까지 가장 최근에 판정한 길이 (없으면 처음 판정할 길이) : 숨은 조각 · 금이 마지막 자리를 지키게 한다
const lastMid = (Frames: Frame[], k: number): number => {
  for (let j = k; j >= 0; j--) if (Frames[j].mid > 0) return Frames[j].mid
  return Frames.find((f) => f.mid > 0)?.mid ?? 1
}

export default function ParametricSearch({ values }: VizProps) {
  const Speed = Number(values.speed) || 1
  const Current = color(values.current, Accent.current)
  const Done = color(values.done, Accent.done)
  const Loop = values.loop !== false
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Frames = useMemo<Frame[]>(() => frames(Logs, Need, Max), [])
  const Steps = useSteps(Frames.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Frames.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const F = Frames[k]
  const Active = F.mid > 0
  const M = lastMid(Frames, k)

  const kindOf = (len: number): CellKind => {
    if (len === F.mid) return 'current'
    const V = F.Known[len - 1]
    if (V === 1) return 'done'
    if (V === -1) return 'out'
    return len >= F.lo && len <= F.hi ? 'range' : 'out'
  }

  return (
    <AlgoPanel
      label="매개 변수 탐색 진행 그림"
      w={W}
      h={H}
      css={Css}
      caption={caption(F, k, Logs, Need)}
      steps={{ k, last: LastIdx, playing: Steps.playing, dispatch: Steps.dispatch }}
      accent={Done}
    >
      <text x={BarX} y={24} style={{ fill: Muted, fontSize: 12, fontWeight: 700 }}>
        {Lab.logs}
      </text>
      {Logs.map((L, j) => {
        const Count = Math.floor(L / M)
        return (
          <g key={`l${j}`}>
            <rect className="ps-log" x={BarX} y={BarY(j)} width={L * Unit} height={BarH} rx={6} style={{ fill: Idle.fill, stroke: Idle.stroke, strokeWidth: 1.5 }} />
            {/* 조각 : 자리와 폭이 길이를 따라 움직이고, 없는 조각은 제자리에서 흐려진다 */}
            {Array.from({ length: L }, (_, c) => (
              <rect
                key={`p${j}-${c}`}
                className="ps-piece"
                x={BarX + 2}
                y={BarY(j) + 2}
                height={BarH - 4}
                rx={4}
                style={{ width: Math.max(M * Unit - 4, 0), fill: rgba(Current, 0.2), stroke: Current, strokeWidth: 1.5, transform: `translateX(${c * M * Unit}px)`, opacity: Active && c < Count ? 1 : 0 }}
              />
            ))}
            {/* 금 : (통나무, 번호) 로 키를 줘서 이어지는 금은 미끄러진다 */}
            {Array.from({ length: L }, (_, c) => {
              const On = Active && c < Count
              return (
                <g key={`x${j}-${c}`} className="ps-cut" style={{ transform: `translateX(${BarX + (c + 1) * M * Unit}px)`, opacity: On ? 1 : 0 }} aria-hidden>
                  <rect x={-1.5} y={BarY(j) + BarH / 2 - CutH / 2} width={3} height={CutH} rx={1.5} style={{ fill: CurStroke, transform: `scaleY(${On ? 1 : 0})` }} />
                </g>
              )
            })}
            <text x={BarX + L * Unit + 12} y={BarY(j) + BarH / 2 + 5} style={{ fill: Faint, fontSize: 13, fontWeight: 700 }}>
              {L}
            </text>
          </g>
        )
      })}
      <text x={X0} y={CellY - 14} style={{ fill: Muted, fontSize: 12, fontWeight: 700 }}>
        {Lab.line}
      </text>
      {Array.from({ length: Max }, (_, i) => {
        const Len = i + 1
        const Kind = kindOf(Len)
        const S = cellLook(Kind, Current, Done)
        const Best = F.end && Len === F.best
        return (
          <g key={`c${i}`}>
            {Kind === 'current' && !Reduced && <rect key={`r${k}`} className="ps-ring" x={colX(i)} y={CellY} width={Cell} height={Cell} rx={8} style={{ fill: 'none', stroke: CurStroke, strokeWidth: 2 }} />}
            <rect className="ps-cell" x={colX(i)} y={CellY} width={Cell} height={Cell} rx={8} style={{ fill: S.fill, stroke: S.stroke, strokeWidth: Best ? 3 : 2, opacity: S.opacity, transform: `scale(${S.scale})` }} />
            <text className="ps-num" x={colX(i) + Cell / 2} y={CellY + Cell / 2 + 5} textAnchor="middle" style={{ fill: S.text, fontSize: 15, fontWeight: 800, opacity: S.opacity, pointerEvents: 'none' }}>
              {Len}
            </text>
          </g>
        )
      })}
    </AlgoPanel>
  )
}
