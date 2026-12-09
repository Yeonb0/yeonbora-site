// Selective Repeat 수신 창 : 창 안에서 이미 받은 칸은 칠함, 창 크기 R_size = 2^(m-1) (원본 jk-0471)
import { Win, type Cell, cells } from '../win'

const P = 'fig-net-sr-recv-window'
const Rn = <>R<sub>n</sub></>
// 창 안 3 ~ 10 : 4 · 7 · 9 는 이미 받음
const Inside: Cell[] = [3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ n: String(n), k: [4, 7, 9].includes(n) ? 'fill' : 'plain' }))

export default function NetSrRecvWindow() {
  return (
    <div className={`${P}-wrap`}>
      <Win
        p={P}
        Cells={[...cells([13, 14, 15, 0, 1, 2], 'out'), ...Inside, ...cells([11, 12, 13, 14, 15, 0, 1], 'out')]}
        win={[7, 14]}
        Pointers={[{ col: 7, label: Rn, text: <>Receive window, <br />next frame expected</> }]}
        Spans={[
          { from: 1, to: 6, text: <>Frames already <br />received</>, left: false },
          { from: 7, to: 14, text: <>Frames that can be received <br />and stored for later delivery. <br />Colored boxes, already received</>, left: false, right: false },
          { from: 15, to: 21, text: <>Frames that <br />cannot be received</>, right: false },
          { from: 7, to: 14, text: <><span className={`${P}-ptr-label`}>R<sub>size</sub></span> = 2<sup>m-1</sup></>, row: 2 },
        ]}
      />
    </div>
  )
}
