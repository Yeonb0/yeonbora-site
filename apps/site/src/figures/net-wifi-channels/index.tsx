// 2.4 GHz 대역의 Channel 1 · 6 · 11 (OFDM 20 MHz, 16.25 MHz 를 sub-carrier 가 씀) (원본 case-study-wi-fi img_4)
// 원본 빨강 칸은 포인트 노랑, 파란 주파수 선 · 글자는 남색 글자색. 눈금은 원본처럼 10 MHz 마다 (2450 은 길게)
// 넓으면 원본처럼 가로 축, 좁으면 축을 세로로 세워 채널 글자가 읽히게 한다
const P = 'fig-net-wifi-channels'
const Ch: [string, number][] = [
  ['Channel 1', 2412],
  ['Channel 6', 2437],
  ['Channel 11', 2462],
]
const Edges: [string, number][] = [
  ['2.4 GHz', 2400],
  ['2.4835 GHz', 2483.5],
  ['2.5 GHz', 2500],
]
const Ticks = [2410, 2420, 2430, 2440, 2450, 2460, 2470, 2480, 2490]
// 채널 모양 (가운데에서 MHz) : 바닥 ±11, 윗변 ±9, 칠한 칸 ±8.125 (원본 비율)
const [Bot, Top, Red] = [11, 9, 8.125]
const Fg = { stroke: 'var(--fig-fg)', strokeWidth: 2 }
const NavyLine = { stroke: 'var(--fig-navy-text)', strokeWidth: 2.4 }
const SvgStyle = { display: 'block', width: '100%', height: 'auto', margin: '0 auto', fontFamily: 'inherit' }

function Wide() {
  const x = (f: number) => (f - 2390) * 7
  const [Ax, Up] = [210, 90]
  return (
    <svg viewBox="0 0 840 270" aria-hidden="true" style={{ ...SvgStyle, maxWidth: '42em' }}>
      {Ch.map(([n, f]) => (
        <g key={n}>
          <path d={`M${x(f - Bot)} ${Ax}L${x(f - Top)} ${Up}H${x(f + Top)}L${x(f + Bot)} ${Ax}`} fill="none" style={Fg} />
          <rect x={x(f - Red)} y={Up} width={Red * 14} height={Ax - Up} style={{ fill: 'var(--fig-point)' }} />
          <text x={x(f)} y={Up + 46} textAnchor="middle" fontSize={20} fontWeight={700} style={{ fill: 'var(--fig-on-point)' }}>
            {n}
          </text>
          <text x={x(f)} y={Up + 82} textAnchor="middle" fontSize={20} fontWeight={700} style={{ fill: 'var(--fig-on-point)' }}>
            {f} MHz
          </text>
        </g>
      ))}
      <line x1={x(2393)} y1={Ax} x2={x(2508)} y2={Ax} style={Fg} />
      {Ticks.map((f) => (
        <line key={f} x1={x(f)} y1={Ax} x2={x(f)} y2={Ax + (f === 2450 ? 44 : 20)} style={Fg} />
      ))}
      {Edges.map(([t, f]) => (
        <g key={t}>
          <line x1={x(f)} y1={60} x2={x(f)} y2={Ax + 50} style={NavyLine} />
          <text x={x(f)} y={48} textAnchor="middle" fontSize={20} fontWeight={700} style={{ fill: 'var(--fig-navy-text)' }}>
            {t}
          </text>
        </g>
      ))}
    </svg>
  )
}

function Narrow() {
  const y = (f: number) => 20 + (f - 2393) * 4
  const [Ax, Far] = [110, 330]
  return (
    <svg viewBox="0 0 340 480" aria-hidden="true" style={{ ...SvgStyle, maxWidth: '24em' }}>
      {Ch.map(([n, f]) => (
        <g key={n}>
          <path d={`M${Ax} ${y(f - Bot)}L${Far} ${y(f - Top)}V${y(f + Top)}L${Ax} ${y(f + Bot)}`} fill="none" style={Fg} />
          <rect x={Ax} y={y(f - Red)} width={Far - Ax} height={Red * 8} style={{ fill: 'var(--fig-point)' }} />
          <text x={(Ax + Far) / 2} y={y(f) - 4} textAnchor="middle" fontSize={19} fontWeight={700} style={{ fill: 'var(--fig-on-point)' }}>
            {n}
          </text>
          <text x={(Ax + Far) / 2} y={y(f) + 20} textAnchor="middle" fontSize={19} fontWeight={700} style={{ fill: 'var(--fig-on-point)' }}>
            {f} MHz
          </text>
        </g>
      ))}
      <line x1={Ax} y1={y(2393)} x2={Ax} y2={y(2507)} style={Fg} />
      {Ticks.map((f) => (
        <line key={f} x1={Ax} y1={y(f)} x2={Ax - (f === 2450 ? 30 : 12)} y2={y(f)} style={Fg} />
      ))}
      {Edges.map(([t, f]) => (
        <g key={t}>
          <line x1={6} y1={y(f)} x2={Far} y2={y(f)} style={NavyLine} />
          <text x={6} y={y(f) - 6} fontSize={16} fontWeight={700} style={{ fill: 'var(--fig-navy-text)' }}>
            {t}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default function NetWifiChannels() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-title`}>
        <b className={`${P}-big`}>802.11g/n (OFDM)</b> 20 MHz ch. width – 16.25 MHz used by sub-carriers
      </div>
      <div className={`${P}-wide`}>
        <Wide />
      </div>
      <div className={`${P}-narrow`}>
        <Narrow />
      </div>
    </div>
  )
}
