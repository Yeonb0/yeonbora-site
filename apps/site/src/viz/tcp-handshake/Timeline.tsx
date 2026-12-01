// client · server 두 줄 타임라인 그림 : segment 가 한 장면에 하나씩 (또는 몇 개씩) 앞으로 뻗어 나간다
// tcp-handshake · tcp-teardown 이 같은 그림을 쓴다 (한 쌍으로 보이게)
import { FadeInClass, clamp01, easeOut, fadeInCss, tween } from '../motion'
import { Role } from '../palette'
import { bandFill, newRange, segSub, type TimelineData } from './timeline'

const W = 440
const ClientX = 110
const ServerX = 330
const HeadY = 20
const LaneTop = 34
const RowStep = 44
const Slope = 18
const ArrowLen = 9
const ArrowHalf = 4.5

const { fg: Fg, dim: Dim, line: Line, primary: Primary, point: Point, navyPoint: Navy, navyText: NavyText } = Role

interface Props {
  Data: TimelineData
  // 장면 번호 · 이번 장면으로 들어오는 진행도 (0 ~ 1)
  k: number
  T: number
  // 색 전환 · 나타남 시간 (ms)
  Ms: number
  Reduced: boolean
  label: string
}

const laneX = (s: 'client' | 'server') => (s === 'client' ? ClientX : ServerX)

export function TimelineScene({ Data, k, T, Ms, Reduced, label }: Props) {
  const { Segs, Scenes, Band } = Data
  const Scene = Scenes[k]
  const [Lo, Hi] = newRange(Scenes, k)
  const Fresh = Hi - Lo
  const Tr = tween(Reduced, Ms, ['fill', 'stroke', 'opacity', 'transform'])
  const rowY = (i: number) => LaneTop + 22 + i * RowStep
  const LaneBottom = rowY(Segs.length - 1) + Slope + 12
  const BarY = LaneBottom + 10
  const CapY = BarY + 44
  const H = CapY + 16
  const Fill = bandFill(Band, Scene.upto)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}. ${Scene.text}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
      <style>{fadeInCss(Ms)}</style>

      {/* 두 줄 : 위에서 아래로 시간이 흐른다 */}
      {[
        [ClientX, Data.clientLabel],
        [ServerX, Data.serverLabel],
      ].map(([x, t]) => (
        <g key={String(x)}>
          <text x={Number(x)} y={HeadY} fill={Fg} fontSize={15} textAnchor="middle" fontWeight={600}>
            {t}
          </text>
          <line x1={Number(x)} y1={LaneTop} x2={Number(x)} y2={LaneBottom} stroke={Line} strokeWidth={2} />
        </g>
      ))}

      {/* 구간 표시 (half-close) : 오른쪽 띠가 위에서 아래로 자란다 */}
      {Band && (
        <g style={{ opacity: Fill > 0 ? 1 : 0, transition: Tr }}>
          <rect
            x={ServerX + 12}
            y={rowY(Band.from)}
            width={4}
            height={rowY(Band.to) - rowY(Band.from)}
            rx={2}
            fill={Navy}
            style={{ transformBox: 'fill-box', transformOrigin: '50% 0%', transform: `scaleY(${Fill})`, transition: Tr }}
          />
          <text fontSize={12} fill={NavyText}>
            {Band.lines.map((t, j) => (
              <tspan key={j} x={ServerX + 24} y={(rowY(Band.from) + rowY(Band.to)) / 2 - 6 + j * 16}>
                {t}
              </tspan>
            ))}
          </text>
        </g>
      )}

      {/* segment : 이번 장면에 새로 나온 것은 앞으로 뻗고 point 색, 지난 것은 제 색으로 */}
      {Segs.slice(0, Scene.upto).map((s, i) => {
        const IsNew = i >= Lo && i < Hi
        const G = IsNew ? easeOut(clamp01(T * Fresh - (i - Lo))) : 1
        const x1 = laneX(s.from)
        const x2 = laneX(s.from === 'client' ? 'server' : 'client')
        const y1 = rowY(i)
        const y2 = y1 + Slope
        const tx = x1 + (x2 - x1) * G
        const ty = y1 + (y2 - y1) * G
        // 화살촉 : 끝에서 진행 방향으로
        const Dx = x2 - x1
        const Dy = y2 - y1
        const Len = Math.hypot(Dx, Dy)
        const Ux = Dx / Len
        const Uy = Dy / Len
        const Head = `${tx},${ty} ${tx - Ux * ArrowLen - Uy * ArrowHalf},${ty - Uy * ArrowLen + Ux * ArrowHalf} ${tx - Ux * ArrowLen + Uy * ArrowHalf},${ty - Uy * ArrowLen - Ux * ArrowHalf}`
        const Color = IsNew ? Point : s.kind === 'data' ? NavyText : Primary
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={tx} y2={ty} strokeWidth={2.5} strokeLinecap="round" style={{ stroke: Color, transition: Tr }} />
            {G > 0.05 && <polygon points={Head} style={{ fill: Color, transition: Tr }} />}
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} fontSize={13} textAnchor="middle" fontFamily="ui-monospace, monospace" style={{ fill: IsNew ? Point : Fg, opacity: IsNew ? clamp01((G - 0.4) / 0.6) : 1, transition: Tr }}>
              {s.label}
            </text>
            {segSub(s) && (
              <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 20} fontSize={12} textAnchor="middle" fontFamily="ui-monospace, monospace" style={{ fill: IsNew ? Point : Dim, opacity: IsNew ? clamp01((G - 0.4) / 0.6) : 1, transition: Tr }}>
                {segSub(s)}
              </text>
            )}
          </g>
        )
      })}

      {/* 끝 : 완료 · 종료 띠 */}
      {Scene.done && (
        <g key={`done${k}`} className={FadeInClass}>
          <line x1={ClientX} y1={BarY} x2={ServerX} y2={BarY} stroke={NavyText} strokeWidth={2} strokeDasharray="5 4" />
          <text x={W / 2} y={BarY + 17} fill={NavyText} fontSize={13} textAnchor="middle">
            {Data.doneText}
          </text>
        </g>
      )}

      <text key={`cap${k}`} className={FadeInClass} x={W / 2} y={CapY} fill={Fg} fontSize={14} textAnchor="middle">
        {Scene.text}
      </text>
    </svg>
  )
}
