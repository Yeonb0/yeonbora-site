// Go-Back-N 송신 창 : a. 밀기 전 (S_f · S_n · 네 구간 · 창 크기) b. 민 뒤 (원본 jk-0465)
// 원본 주황 칸 (보냈지만 ACK 못 받음) 은 포인트 노랑으로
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
          { col: 4, label: Sf, text: <>Send window, <br />first outstanding frame</> },
          { col: 11, label: Sn, text: <>Send window, <br />next frame to send</> },
        ]}
        Spans={[
          { from: 1, to: 3, text: 'Frames already acknowledged', left: false },
          { from: 4, to: 10, text: 'Frames sent, but not acknowledged (outstanding)' },
          { from: 11, to: 18, text: 'Frames that can be sent, but not received from upper layer' },
          { from: 19, to: 21, text: 'Frames that cannot be sent', right: false },
          { from: 4, to: 18, text: <>Send window, size <span className={`${P}-ptr-label`}>S<sub>size</sub></span> = 2<sup>m</sup> - 1</>, row: 2 },
        ]}
        sub="a. Send window before sliding"
      />
      <Win
        p={P}
        Cells={[...cells([13, 14, 15, 0, 1, 2], 'out'), ...cells([3, 4, 5, 6], 'fill'), ...cells([7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1], 'plain')]}
        win={[7, 21]}
        Pointers={[
          { col: 7, label: Sf },
          { col: 11, label: Sn },
        ]}
        sub="b. Send window after sliding"
      />
    </div>
  )
}
