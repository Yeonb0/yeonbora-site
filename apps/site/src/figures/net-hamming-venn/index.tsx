// Hamming (7, 4) : check bit C1 · C2 · C4 세 원과 겹친 자리의 data bit D3 · D5 · D6 · D7 (원본 jk-0442)
// 원본 초록 (C 만 있는 자리) 은 주 색, 하늘색 (겹친 자리) 은 남색 글자색으로 채운다
const P = 'fig-net-hamming-venn'
const R = 110
const C: Record<string, [number, number]> = { c1: [150, 150], c2: [250, 150], c4: [200, 236] }
const Ink = { fill: 'var(--fig-on-point)' }

function Lab({ x, y, t, s }: { x: number; y: number; t: string; s: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={30} fontWeight={700} style={Ink}>
      {t}
      <tspan fontSize={20} dy={8}>
        {s}
      </tspan>
    </text>
  )
}

const circle = (k: string) => <circle cx={C[k][0]} cy={C[k][1]} r={R} />

export default function NetHammingVenn() {
  // 두 원이 겹친 자리 : a 원을 b 원 모양으로 자른다 (clipPath id 는 그림 id 로 시작해 글 안에서 겹치지 않게)
  const Pairs: [string, string][] = [
    ['c1', 'c2'],
    ['c1', 'c4'],
    ['c2', 'c4'],
  ]
  return (
    <svg viewBox="0 0 400 366" aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: '20em', height: 'auto', margin: '0 auto', padding: '0.6em', boxSizing: 'border-box', borderRadius: '8px', background: 'var(--fig-bg)' }}>
      <defs>
        {Object.keys(C).map((k) => (
          <clipPath key={k} id={`${P}-${k}`}>
            {circle(k)}
          </clipPath>
        ))}
      </defs>
      {Object.keys(C).map((k) => (
        <circle key={k} cx={C[k][0]} cy={C[k][1]} r={R} style={{ fill: 'var(--fig-primary)' }} />
      ))}
      {Pairs.map(([a, b]) => (
        <circle key={a + b} cx={C[a][0]} cy={C[a][1]} r={R} clipPath={`url(#${P}-${b})`} style={{ fill: 'var(--fig-navy-text)' }} />
      ))}
      {Object.keys(C).map((k) => (
        <circle key={`s${k}`} cx={C[k][0]} cy={C[k][1]} r={R} fill="none" style={{ stroke: 'var(--fig-fg)', strokeWidth: 2.5 }} />
      ))}
      <Lab x={92} y={142} t="C" s="1" />
      <Lab x={308} y={142} t="C" s="2" />
      <Lab x={200} y={318} t="C" s="4" />
      <Lab x={200} y={102} t="D" s="3" />
      <Lab x={146} y={232} t="D" s="5" />
      <Lab x={254} y={232} t="D" s="6" />
      <Lab x={200} y={186} t="D" s="7" />
    </svg>
  )
}
