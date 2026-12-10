// Go-Back-N 송신 창 : a. 밀기 전 (S_f · S_n · 네 구간 · 창 크기) b. 민 뒤 (원본 jk-0465)
// 원본 주황 칸 (보냈지만 ACK 못 받음) 은 포인트 노랑으로
// 설명은 한국어로 옮기고 (2026-12-10 관리자 반려 메모), 범위마다 칸 색에 맞춘 색으로 구분
import { Win, cells } from '../win'

const P = 'fig-net-gbn-send-window'
const Sf = <>S<sub>f</sub></>
const Sn = <>S<sub>n</sub></>

export default function NetGbnSendWindow() {
  return (
    <div className={`${P}-wrap`}>
      <Win
        p={P}
        Cells={[...cells([13, 14, 15], 'out'), ...cells([0, 1, 2, 3, 4, 5, 6], 'fill'), ...cells([7, 8, 9, 10, 11, 12, 13, 14], 'plain'), ...cells([15, 0, 1], 'out')]}
        win={[4, 18]}
        Pointers={[
          { col: 4, label: Sf, text: <>송신 창, <br />ACK 을 기다리는 첫 frame</> },
          { col: 11, label: Sn, text: <>송신 창, <br />다음에 보낼 frame</> },
        ]}
        Spans={[
          { from: 1, to: 3, text: '이미 ACK 받은 frame', left: false, tone: 'dim' },
          { from: 4, to: 10, text: '보냈지만 ACK 못 받은 frame (outstanding)', tone: 'point' },
          { from: 11, to: 18, text: '보낼 수 있지만 아직 상위 계층에서 받지 않은 frame', tone: 'primary' },
          { from: 19, to: 21, text: '보낼 수 없는 frame', right: false, tone: 'dim' },
          { from: 4, to: 18, text: <>송신 창 크기 <span className={`${P}-ptr-label`}>S<sub>size</sub></span> = 2<sup>m</sup> - 1</>, row: 2, tone: 'navy' },
        ]}
        sub="a. 밀기 전 송신 창"
      />
      <Win
        p={P}
        Cells={[...cells([13, 14, 15, 0, 1, 2], 'out'), ...cells([3, 4, 5, 6], 'fill'), ...cells([7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1], 'plain')]}
        win={[7, 21]}
        Pointers={[
          { col: 7, label: Sf },
          { col: 11, label: Sn },
        ]}
        sub="b. 민 뒤 송신 창"
      />
    </div>
  )
}
