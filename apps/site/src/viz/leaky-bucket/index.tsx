// Leaky Bucket : 들어오는 양은 들쭉날쭉해도 구멍으로 나가는 양은 늘 일정하다 (burst 허락 X)
// Token Bucket 과 같은 칸 배치 · 같은 시간축으로 그려 나란히 비교할 수 있다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import { valueAt, type Seg } from '../token-bucket/bucket'
import { BucketGlyph, CapY, H, LevelPanel, LevelY, niceMax, RatePanel, RateY, tx, ry, useCursor, W } from '../token-bucket/panels'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { leakyBucket, leakyCaptions } from './leaky'

const StepMs = 1100
const HoldMs = 2400

const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, primaryDeep: Deep, point: Point } = Role

// 노트 그림 : burst 12 Mbps (0 ~ 2 s) 와 2 Mbps (7 ~ 10 s)
const Segs: Seg[] = [
  { from: 0, to: 2, rate: 12 },
  { from: 7, to: 10, rate: 2 },
]
const End = 10

type Labels = { input: string; out: string; rate: string; level: string; time: string; bucket: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { input: L.input ?? '', out: L.out ?? '', rate: L.rate ?? '', level: L.level ?? '', time: L.time ?? '', bucket: L.bucket ?? '' }
}

export default function LeakyBucket({ values }: VizProps) {
  const Out = Number(values.out) || 3
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Samples = useMemo(() => leakyBucket(Segs, Out, End), [Out])
  const Scenes = useMemo(() => leakyCaptions(Segs, Out, End), [Out])
  const Steps = useSteps(Scenes.length, { stepMs: StepMs, holdMs: HoldMs, speed: Speed, loop: Loop, reduced: Reduced })
  const LastIdx = Scenes.length - 1
  const k = Math.min(Steps.k, LastIdx)
  const Ms = tweenMs(StepMs, Speed)
  const t = useCursor(
    Scenes.map((s) => s.t),
    k,
    Ms * 2,
    Reduced,
  )

  const Peak = Math.max(...Samples.map((s) => s.backlog))
  const LevelMax = niceMax(Peak)
  const YMax = niceMax(Math.max(12, Out))
  const Backlog = valueAt(Samples, t, 'backlog')
  const Pts = Samples.map((s): [number, number] => [s.t, s.backlog])
  // 나가는 속도 : 첫 표본 (0) 은 빼고 지금까지
  const OutPts = Samples.filter((s) => s.t > 0 && s.t <= t).map((s) => `${tx(s.t, End)},${ry(s.out, YMax)}`)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Leaky Bucket, 나가는 속도 ${Out} Mbps. ${Scenes[k].text}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 위 칸 : 들어오는 traffic 과 일정하게 나가는 속도 */}
        <RatePanel Segs={Segs} end={End} YMax={YMax} t={t} title={Lab.rate}>
          {OutPts.length > 1 && <polyline points={OutPts.join(' ')} fill="none" stroke={Point} strokeWidth={2.5} />}
        </RatePanel>
        <g fontSize={12}>
          <line x1={16} x2={34} y1={RateY + 12} y2={RateY + 12} stroke={Primary} strokeWidth={2.5} />
          <text x={40} y={RateY + 12} fill={Fg} dominantBaseline="middle">
            {Lab.input}
          </text>
          <line x1={16} x2={34} y1={RateY + 34} y2={RateY + 34} stroke={Point} strokeWidth={2.5} />
          <text x={40} y={RateY + 34} fill={Point} dominantBaseline="middle">
            {Lab.out} {Out}
          </text>
        </g>

        {/* 아래 칸 : bucket 에 쌓인 양 */}
        <LevelPanel Points={Pts} end={End} YMax={LevelMax} t={t} now={Backlog} title={Lab.level} timeLabel={Lab.time} tUnit="s" stroke={Primary} />
        <text x={16} y={LevelY - 12} fill={Dim} fontSize={12}>
          {Lab.bucket}
        </text>
        <BucketGlyph x={16} y={LevelY} w={88} h={76} ratio={Backlog / LevelMax} clipId="lb-clip" fill={Deep} hole />
        <text x={60} y={LevelY + 104} fill={Fg} fontSize={12} textAnchor="middle">
          {Math.round(Backlog * 10) / 10} Mb
        </text>

        <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={k === LastIdx ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Scenes[k].text}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
