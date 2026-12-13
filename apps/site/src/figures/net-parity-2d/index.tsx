// 2차원 parity : 7 x 4 데이터 + Row parities + Column parities (원본 jk-0439, a)
import { ParityPanel } from '../parity'

export default function NetParity2d() {
  return <ParityPanel p="fig-net-parity-2d" labels caption="a. Design of row and column parities" />
}
