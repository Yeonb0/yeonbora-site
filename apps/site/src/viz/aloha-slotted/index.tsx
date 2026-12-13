// Slotted ALOHA : Frame 은 slot 경계에서만 나가고, 같은 slot 에 둘 이상이면 Collision duration (원본 medium-access-control img_7)
import { LaneChartViz, type LaneChart } from '../mac-lanes'
import type { VizProps } from '../types'

// 시각은 원본 그림의 가로 픽셀 (slot 경계 222 · 331 · 439 · 547 · 656 · 764 · 873)
const S = [222, 331, 439, 547, 656, 764, 873]
const Chart: LaneChart = {
  from: 205,
  to: 880,
  lanes: ['Station 1', 'Station 2', 'Station 3', 'Station 4'],
  frames: [
    { lane: 0, t0: S[0], t1: S[1], label: 'Frame 1.1' },
    { lane: 0, t0: S[2], t1: S[3], label: 'Frame 1.2' },
    { lane: 1, t0: S[1], t1: S[2], label: 'Frame 2.1' },
    { lane: 1, t0: S[3], t1: S[4], label: 'Frame 2.2' },
    { lane: 2, t0: S[1], t1: S[2], label: 'Frame 3.1' },
    { lane: 2, t0: S[5], t1: S[6], label: 'Frame 3.2' },
    { lane: 3, t0: S[2], t1: S[3], label: 'Frame 4.1' },
    { lane: 3, t0: S[4], t1: S[5], label: 'Frame 4.2' },
  ],
  shades: [
    { t0: S[1], t1: S[2] },
    { t0: S[2], t1: S[3] },
  ],
  shadeText: 'above',
  slots: S,
  arrow: true,
  marks: [205, ...S.slice(1), 880],
  aria: 'Slotted ALOHA : Slot 1 ~ 6 에 나가는 Station 1 ~ 4 의 Frame, Slot 2 · 3 은 Collision duration',
}

export default function AlohaSlotted({ values }: VizProps) {
  return <LaneChartViz chart={Chart} values={values} />
}
