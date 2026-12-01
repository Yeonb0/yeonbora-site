// Token Bucket : token 이 일정한 속도 r 로 쌓이고 (bucket 크기까지만), burst 가 오면 쌓인 token 으로 한꺼번에 보낸다
// Leaky Bucket 과 같은 칸 배치 · 같은 시간축으로 그려 나란히 비교할 수 있다
import { useMemo } from 'react'
import { FadeInClass, fadeInCss, tweenMs } from '../motion'
import { Role } from '../palette'
import { StepControls } from '../StepControls'
import { useSteps } from '../steps'
import type { VizProps } from '../types'
import { useReducedMotion } from '../useReducedMotion'
import { levelAt, tokenBucket, tokenCaptions, type Seg } from './bucket'
import { BucketGlyph, CapY, H, LevelH, LevelPanel, LevelY, niceMax, PlotW, PlotX, RatePanel, RateY, W, ry, tx, useCursor } from './panels'

const StepMs = 1100
const HoldMs = 2400

const { bg: Bg, fg: Fg, dim: Dim, primary: Primary, point: Point, navyText: NavyText } = Role

// 노트 예시 : 입력 traffic (ms · kbps), 0 ~ 10ms 는 사용 X
const Segs: Seg[] = [
  { from: 10, to: 30, rate: 40 },
  { from: 30, to: 40, rate: 50 },
  { from: 40, to: 60, rate: 10 },
  { from: 60, to: 100, rate: 20 },
]
const End = 100

type Labels = { input: string; rate: string; level: string; time: string; bucket: string; delay: string }

const readLabels = (v: unknown): Labels => {
  const L = (typeof v === 'object' && v ? v : {}) as Partial<Labels>
  return { input: L.input ?? '', rate: L.rate ?? '', level: L.level ?? '', time: L.time ?? '', bucket: L.bucket ?? '', delay: L.delay ?? '' }
}

export default function TokenBucket({ values }: VizProps) {
  const R = Number(values.r) || 15
  const Cap = Math.round(Number(values.capacity) || 950)
  const Speed = Number(values.speed) || 1
  const Size = Number(values.size) || 480
  const Loop = values.loop === true
  const Lab = readLabels(values.labels)
  const Reduced = useReducedMotion()

  const Samples = useMemo(() => tokenBucket(Segs, R, Cap, End), [R, Cap])
  const Scenes = useMemo(() => tokenCaptions(Segs, R, End, Cap), [R, Cap])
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

  const Level = levelAt(Samples, t)
  const Backlog = levelAt(Samples, t, 'backlog')
  const YMax = niceMax(Math.max(50, R))
  const Delayed = Samples.some((s) => s.backlog > 0)
  const LevelPts = Samples.map((s): [number, number] => [s.t, s.level])
  const BacklogPts = Samples.filter((s) => s.t <= t).map((s) => `${tx(s.t, End)},${LevelY + LevelH - (Math.min(s.backlog, Cap) / Cap) * LevelH}`)

  return (
    <div style={{ width: `min(${Size}px, 100%)`, margin: '0 auto', background: Bg, borderRadius: 8, paddingBottom: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Token Bucket, r = ${R} kbps, bucket ${Cap} bit. ${Scenes[k].text}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
        <style>{fadeInCss(Ms)}</style>

        {/* 위 칸 : 입력 traffic 과 token 속도 r */}
        <RatePanel Segs={Segs} end={End} YMax={YMax} t={t} title={Lab.rate}>
          <line x1={PlotX} x2={PlotX + PlotW} y1={ry(R, YMax)} y2={ry(R, YMax)} stroke={NavyText} strokeWidth={1.5} strokeDasharray="5 4" />
        </RatePanel>
        <g fontSize={12}>
          <line x1={16} x2={34} y1={RateY + 12} y2={RateY + 12} stroke={Primary} strokeWidth={2.5} />
          <text x={40} y={RateY + 12} fill={Fg} dominantBaseline="middle">
            {Lab.input}
          </text>
          <line x1={16} x2={34} y1={RateY + 34} y2={RateY + 34} stroke={NavyText} strokeWidth={1.5} strokeDasharray="5 4" />
          <text x={40} y={RateY + 34} fill={NavyText} dominantBaseline="middle">
            r = {R}
          </text>
        </g>

        {/* 아래 칸 : bucket 안 token */}
        <LevelPanel Points={LevelPts} end={End} YMax={Cap} t={t} now={Level} title={Lab.level} timeLabel={Lab.time} tUnit="ms" stroke={NavyText}>
          {Delayed && BacklogPts.length > 1 && <polyline points={BacklogPts.join(' ')} fill="none" stroke={Point} strokeWidth={2} strokeDasharray="4 3" />}
        </LevelPanel>
        <text x={16} y={LevelY - 12} fill={Dim} fontSize={12}>
          {Lab.bucket}
        </text>
        <BucketGlyph x={16} y={LevelY} w={88} h={76} ratio={Level / Cap} clipId="tb-clip" fill={Role.navyPoint} />
        <text x={60} y={LevelY + 96} fill={NavyText} fontSize={12} textAnchor="middle">
          {Math.round(Level)} / {Cap}
        </text>
        {Backlog > 0.5 && (
          <text x={60} y={LevelY + 114} fill={Point} fontSize={12} textAnchor="middle">
            {Lab.delay} {Math.round(Backlog)}
          </text>
        )}

        <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={k === LastIdx ? Point : Fg} fontSize={13} textAnchor="middle" dominantBaseline="middle">
          {Scenes[k].text}
        </text>
      </svg>
      <StepControls k={k} last={LastIdx} playing={Steps.playing} dispatch={Steps.dispatch} accent={Primary} />
    </div>
  )
}
