// 2차원 parity : 같은 줄 · 같은 열에 두 개씩, 오류 넷은 못 찾는다 (원본 jk-0441, e). 원본처럼 회색 바탕
import { ParityPanel } from '../parity'

export default function NetParity2dFour() {
  return <ParityPanel p="fig-net-parity-2d-four" gray errs={[[0, 3], [0, 4], [2, 3], [2, 4]]} caption="e. Four errors cannot be detected" />
}
