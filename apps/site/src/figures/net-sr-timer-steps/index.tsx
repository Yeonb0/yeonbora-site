// Selective Repeat 에서 timer 를 하나만 쓸 때의 진행 (원본 jk-0473 : 번호 붙은 글)
const P = 'fig-net-sr-timer-steps'

const Arrow = () => <span className={`${P}-to`}> → </span>

export default function NetSrTimerSteps() {
  return (
    <ol className={`${P}-list`}>
      <li>Sender가 Frame 0, 1, 2, 3을 전송 (Timer를 Frame 0에 대해 시작)</li>
      <li>Frame 0<Arrow />정상 수신, ACK(1) 도착</li>
      <li>Timer를 Frame 1에 대해 리셋</li>
      <li>Frame 1<Arrow /><b>lost</b></li>
      <li>Frame 2<Arrow />정상 수신, 버퍼에 저장</li>
      <li>Frame 3<Arrow />정상 수신, 버퍼에 저장</li>
      <li>ACK(1)을 받았으므로 window가 이동하여 Sender가 Frame 4를 전송</li>
      <li>Frame 4<Arrow /><b>lost</b></li>
      <li>Frame 1에 대한 timeout 발생<Arrow />Frame 1만 재전송</li>
      <li>Frame 1 정상 수신<Arrow />ACK 도착</li>
    </ol>
  )
}
