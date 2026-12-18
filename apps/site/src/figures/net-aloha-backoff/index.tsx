// Pure ALOHA 재전송 순서도 (원본 medium-access-control img_6) : 보내고 time-out 동안 ACK 을 기다리고, 못 받으면 K 를 늘려 back-off
// 기호 설명은 위에 글자로, 순서도는 원본처럼 오른쪽 (보내기) · 왼쪽 (back-off) 두 줄
import { Arrow, Elbow, Rich } from '../mac-text'

const P = 'fig-net-aloha-backoff'
const LX = 140
const RX = 360
const Hy = 336

const Fill = (v: string) => ({ fill: `var(--fig-${v})` })
const Line = { stroke: 'var(--fig-fg)', strokeWidth: 1.5 }

const Hex = ({ cx, t, cy = Hy }: { cx: number; t: string; cy?: number }) => (
  <g>
    <polygon points={`${cx - 60},${cy} ${cx - 42},${cy - 28} ${cx + 42},${cy - 28} ${cx + 60},${cy} ${cx + 42},${cy + 28} ${cx - 42},${cy + 28}`} style={Fill('point')} />
    <Rich x={cx} y={cy + 5} t={t} fill="on-point" />
  </g>
)

const Oval = ({ cx, cy, t }: { cx: number; cy: number; t: string }) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={44} ry={16} style={Fill('dim')} />
    <Rich x={cx} y={cy + 5} t={t} fill="on-point" />
  </g>
)

// 상자 : 가운데 x, 위 y, 폭, 높이, 바탕 (없으면 테두리만)
const Box = ({ cx, y, w, h, t, fill, size = 15 }: { cx: number; y: number; w: number; h: number; t: string; fill?: string; size?: number }) => (
  <g>
    <rect x={cx - w / 2} y={y} width={w} height={h} style={fill ? Fill(fill) : { fill: 'var(--fig-bg)', ...Line }} />
    <Rich x={cx} y={y + h / 2 + 5} t={t} fill={fill ? 'on-point' : 'fg'} size={size} />
  </g>
)

export default function NetAlohaBackoff() {
  return (
    <div className={`${P}-wrap`}>
      <ul className={`${P}-legend`}>
        <li>K: Number of attempts</li>
        <li>
          T<sub>p</sub>: Maximum propagation time
        </li>
        <li>
          T<sub>fr</sub>: Average transmission time for a frame
        </li>
        <li>
          T<sub>B</sub>: Back-off time
        </li>
      </ul>
      <svg className={`${P}-wide`} viewBox="0 0 470 450" aria-hidden="true" style={{ display: 'block', width: '100%', maxWidth: '30em', height: 'auto', margin: '0 auto' }}>
        {/* 오른쪽 : Start → K = 0 → Send → Wait → ACK received? */}
        <Rich x={RX - 52} y={26} t={'Station has\na frame to send'} fill="navy-text" anchor="end" size={14} />
        <Oval cx={RX} cy={30} t="Start" />
        <Arrow x0={RX} y0={46} x1={RX} y1={74} />
        <Box cx={RX} y={74} w={120} h={30} t="K = 0" />
        <Arrow x0={RX} y0={104} x1={RX} y1={146} />
        <Box cx={RX} y={146} w={190} h={44} t="Send the frame" fill="navy-text" />
        <Arrow x0={RX} y0={190} x1={RX} y1={226} />
        <Box cx={RX} y={226} w={190} h={50} t={'Wait time-out time\n(2 × T_{p})'} fill="primary" />
        <Arrow x0={RX} y0={276} x1={RX} y1={Hy - 28} />
        <Hex cx={RX} t={'ACK\nreceived?'} />
        <Arrow x0={RX} y0={Hy + 28} x1={RX} y1={418} />
        <Rich x={RX + 8} y={392} t="Yes" anchor="start" />
        <Oval cx={RX} cy={434} t="Success" />
        {/* No : K = K + 1 → K > K_max */}
        <Arrow x0={RX - 60} y0={Hy} x1={286} y1={Hy} />
        <Rich x={300} y={Hy - 20} t="No" anchor="end" size={14} />
        <Box cx={250} y={Hy - 15} w={72} h={30} t="K = K + 1" size={13} />
        <Arrow x0={214} y0={Hy} x1={LX + 60} y1={Hy} />
        <Hex cx={LX} t="K > K_{max}" />
        <Rich x={LX - 64} y={Hy} t={'K_{max} is\nnormally 15'} fill="navy-text" anchor="end" size={13} />
        <Arrow x0={LX} y0={Hy + 28} x1={LX} y1={418} />
        <Rich x={LX + 8} y={392} t="Yes" anchor="start" />
        <Oval cx={LX} cy={434} t="Abort" />
        {/* 왼쪽 위로 : Choose R → Wait T_B → 다시 Send */}
        <Arrow x0={LX} y0={Hy - 28} x1={LX} y1={290} />
        <Rich x={LX + 8} y={304} t="No" anchor="start" size={14} />
        <Box cx={LX} y={226} w={190} h={64} t={'Choose a random\nnumber R between\n0 and 2^{K} - 1'} />
        <Arrow x0={LX} y0={226} x1={LX} y1={196} />
        <Box cx={LX} y={146} w={190} h={50} t={'Wait T_{B} time\n(T_{B} = R × T_{p} or R × T_{fr})'} fill="primary" size={14} />
        <Elbow pts={[[LX, 146], [LX, 125], [RX, 125]]} />
      </svg>
      <Narrow />
    </div>
  )
}

// 좁은 화면 : 한 줄로 내려가고 Yes 는 오른쪽, 다시 보내는 길은 왼쪽 바깥으로 올라간다
function Narrow() {
  const C = 130
  return (
    <svg className={`${P}-narrow`} viewBox="0 0 330 660" aria-hidden="true" style={{ width: '100%', maxWidth: '22em', height: 'auto', margin: '0 auto' }}>
      <Oval cx={C} cy={24} t="Start" />
      <Rich x={182} y={20} t={'Station has\na frame to send'} fill="navy-text" anchor="start" size={14} />
      <Arrow x0={C} y0={40} x1={C} y1={62} />
      <Box cx={C} y={62} w={120} h={30} t="K = 0" />
      <Arrow x0={C} y0={92} x1={C} y1={128} />
      <Box cx={C} y={128} w={200} h={42} t="Send the frame" fill="navy-text" />
      <Arrow x0={C} y0={170} x1={C} y1={196} />
      <Box cx={C} y={196} w={200} h={48} t={'Wait time-out time\n(2 × T_{p})'} fill="primary" />
      <Arrow x0={C} y0={244} x1={C} y1={274} />
      <Hex cx={C} cy={302} t={'ACK\nreceived?'} />
      <Arrow x0={C + 60} y0={302} x1={236} y1={302} />
      <Rich x={213} y={294} t="Yes" size={14} />
      <Oval cx={282} cy={302} t="Success" />
      <Arrow x0={C} y0={330} x1={C} y1={356} />
      <Rich x={C + 8} y={348} t="No" anchor="start" size={14} />
      <Box cx={C} y={356} w={110} h={30} t="K = K + 1" />
      <Arrow x0={C} y0={386} x1={C} y1={412} />
      <Hex cx={C} cy={440} t="K > K_{max}" />
      <Arrow x0={C + 60} y0={440} x1={236} y1={440} />
      <Rich x={213} y={432} t="Yes" size={14} />
      <Oval cx={282} cy={440} t="Abort" />
      <Rich x={282} y={482} t={'K_{max} is\nnormally 15'} fill="navy-text" size={13} />
      <Arrow x0={C} y0={468} x1={C} y1={506} />
      <Rich x={C + 8} y={492} t="No" anchor="start" size={14} />
      <Box cx={C} y={506} w={200} h={64} t={'Choose a random\nnumber R between\n0 and 2^{K} - 1'} />
      <Arrow x0={C} y0={570} x1={C} y1={596} />
      <Box cx={C} y={596} w={224} h={50} t={'Wait T_{B} time\n(T_{B} = R × T_{p} or R × T_{fr})'} fill="primary" size={14} />
      <Elbow pts={[[C - 112, 621], [8, 621], [8, 110], [C, 110]]} />
    </svg>
  )
}
