// Selective Repeat 수신 창 : 창 안에서 이미 받은 칸은 칠함, 창 크기 R_size = 2^(m-1) (원본 jk-0471)
// 설명은 한국어로 옮기고 (2026-12-10 관리자 반려 메모), 범위마다 색으로 구분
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
        Pointers={[{ col: 7, label: Rn, text: <>수신 창, <br />다음에 받을 frame</> }]}
        Spans={[
          { from: 1, to: 6, text: <>이미 받은 <br />frame</>, left: false, tone: 'dim' },
          { from: 7, to: 14, text: <>받아서 저장했다가 <br />나중에 넘길 수 있는 frame. <br />칠한 칸은 이미 받음</>, left: false, right: false, tone: 'point' },
          { from: 15, to: 21, text: <>받을 수 없는 <br />frame</>, right: false, tone: 'dim' },
          { from: 7, to: 14, text: <>수신 창 크기 <span className={`${P}-ptr-label`}>R<sub>size</sub></span> = 2<sup>m-1</sup></>, row: 2, tone: 'navy' },
        ]}
      />
    </div>
  )
}
