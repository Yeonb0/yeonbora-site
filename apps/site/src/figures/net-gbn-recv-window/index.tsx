// Go-Back-N 수신 창 : 한 칸 (R_n), a. 받기 전 b. 민 뒤 (원본 jk-0466)
import { Win, cells } from '../win'

const P = 'fig-net-gbn-recv-window'
const Rn = <>R<sub>n</sub></>
const Before = [13, 14, 15, 0, 1, 2]
const After = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1]

export default function NetGbnRecvWindow() {
  return (
    <div className={`${P}-wrap`}>
      <Win
        p={P}
        Cells={[...cells(Before, 'out'), ...cells([3], 'fill'), ...cells(After, 'out')]}
        win={[7, 7]}
        Pointers={[{ col: 7, label: Rn, text: 'Receive window, next frame expected' }]}
        Spans={[
          { from: 1, to: 6, text: <>Frames already received <br />and acknowledged</>, left: false },
          { from: 8, to: 21, text: <>Frames that cannot be received <br />until the window slides</>, right: false },
        ]}
        sub="a. Receive window"
      />
      <Win
        p={P}
        Cells={[...cells([13, 14, 15, 0, 1, 2], 'out'), ...cells([3], 'out'), ...cells([4], 'fill'), ...cells(After.slice(1), 'out')]}
        win={[8, 8]}
        Pointers={[{ col: 8, label: Rn }]}
        sub="b. Window after sliding"
      />
    </div>
  )
}
