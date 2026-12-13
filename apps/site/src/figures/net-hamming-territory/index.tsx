// 해밍 거리와 정정 : 유효한 codeword x · y 마다 반지름 t 의 영역, d_min > 2t 면 영역이 겹치지 않는다 (원본 jk-0437)
// 점 자리는 원본 그림 그대로. 범례는 넓으면 오른쪽, 좁으면 아래
import { Head, Sub, Svg, Txt } from '../seq'

const P = 'fig-net-hamming-territory'
const Left: [number, number][] = [[226, 67], [71, 97], [168, 89], [234, 113], [304, 141], [123, 141], [66, 169], [183, 159], [26, 212], [92, 214], [196, 235], [253, 238], [130, 276], [235, 276], [294, 281], [71, 308], [125, 313], [198, 308], [210, 348]]
const Right: [number, number][] = [[550, 58], [447, 89], [490, 105], [560, 129], [665, 136], [436, 151], [607, 151], [632, 186], [576, 199], [395, 238], [638, 233], [680, 247], [456, 280], [507, 280], [578, 276], [472, 335], [577, 345]]
const Fg = { stroke: 'var(--fig-fg)', strokeWidth: 2 }
const Dot = { fill: 'var(--fig-primary)' }
const Sq = { fill: 'var(--fig-dim)', stroke: 'var(--fig-fg)', strokeWidth: 1.5 }

export default function NetHammingTerritory() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-main`}>
        <Svg w={720} h={414} max={40}>
          <circle cx={172} cy={205} r={146} fill="none" style={Fg} />
          <circle cx={540} cy={205} r={146} fill="none" style={Fg} />
          {[...Left, ...Right].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={7} style={Dot} />
          ))}
          <Txt x={172} y={42} t="Territory of x" size={22} />
          <Txt x={540} y={42} t="Territory of y" size={22} />
          <rect x={157} y={190} width={30} height={30} style={Sq} />
          <rect x={525} y={190} width={30} height={30} style={Sq} />
          <Txt x={140} y={213} t="x" size={22} />
          <Txt x={570} y={186} t="y" size={22} />
          <line x1={187} y1={205} x2={316} y2={205} style={Fg} />
          <Head x={318} y={205} dx={1} dy={0} size={12} />
          <Txt x={250} y={194} t="Radius t" size={22} />
          <line x1={525} y1={205} x2={396} y2={205} style={Fg} />
          <Head x={394} y={205} dx={-1} dy={0} size={12} />
          <Txt x={462} y={194} t="Radius t" size={22} />
          <line x1={172} y1={220} x2={172} y2={396} style={{ ...Fg, strokeWidth: 1.5, strokeDasharray: '6 5' }} />
          <line x1={540} y1={220} x2={540} y2={396} style={{ ...Fg, strokeWidth: 1.5, strokeDasharray: '6 5' }} />
          <line x1={174} y1={390} x2={538} y2={390} style={{ ...Fg, strokeWidth: 1.5 }} />
          <Head x={174} y={390} dx={-1} dy={0} size={12} />
          <Head x={538} y={390} dx={1} dy={0} size={12} />
          <Sub x={340} y={378} t="d" s="min" size={22} />
          <Txt x={390} y={378} t="> 2t" size={22} />
        </Svg>
      </div>
      <div className={`${P}-legend`}>
        <div className={`${P}-lt`}>Legend</div>
        <div className={`${P}-li`}>
          <span className={`${P}-sq`} />
          Any valid codeword
        </div>
        <div className={`${P}-li`}>
          <span className={`${P}-dot`} />
          <span>
            Any corrupted codeword
            <br />
            with 1 to t errors
          </span>
        </div>
      </div>
    </div>
  )
}
