// Pure ALOHA : Station 1 ~ 4 의 Frame 이 아무 때나 나가고, 겹치는 구간이 Collision duration (원본 medium-access-control img_5)
import { LaneChartViz, type LaneChart } from '../mac-lanes'
import type { VizProps } from '../types'

// 시각은 원본 그림의 가로 픽셀
const Chart: LaneChart = {
  from: 210,
  to: 1100,
  lanes: ['Station 1', 'Station 2', 'Station 3', 'Station 4'],
  frames: [
    { lane: 0, t0: 228, t1: 355, label: 'Frame 1.1' },
    { lane: 0, t0: 500, t1: 628, label: 'Frame 1.2' },
    { lane: 1, t0: 406, t1: 535, label: 'Frame 2.1' },
    { lane: 1, t0: 713, t1: 841, label: 'Frame 2.2' },
    { lane: 2, t0: 366, t1: 494, label: 'Frame 3.1' },
    { lane: 2, t0: 941, t1: 1069, label: 'Frame 3.2' },
    { lane: 3, t0: 432, t1: 560, label: 'Frame 4.1' },
    { lane: 3, t0: 777, t1: 905, label: 'Frame 4.2' },
  ],
  shades: [
    { t0: 405, t1: 560 },
    { t0: 775, t1: 845 },
  ],
  shadeText: 'below',
  marks: [210, 355, 560, 845, 1100],
  aria: 'Pure ALOHA : Station 1 ~ 4 의 Frame 과 Collision duration 두 곳',
}

// 장면마다 한 줄 설명 (본문 · 원본 그림에서, clock.k 순서)
export const SceneNotes = [
  'Station 1 ~ 4 는 보낼 frame 이 있으면 즉시 보낸다',
  'Station 1 이 Frame 1.1 을 보낸다. 겹치는 frame 이 없다',
  'Frame 3.1 · 2.1 · 4.1 · 1.2 가 겹친다 : Collision duration',
  'Frame 2.2 · 4.2 가 겹쳐 또 Collision duration',
  'Frame 3.2 는 겹치는 frame 없이 나간다',
]

export default function AlohaPure({ values }: VizProps) {
  return <LaneChartViz chart={Chart} values={values} notes={SceneNotes} />
}
