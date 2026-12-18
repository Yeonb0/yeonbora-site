// 802.11n Data rate 계산 단계형 시각화 : 자료는 board.ts (원본 case-study-wi-fi img_11), 그리기는 ../board
import { BoardViz } from '../board'
import type { VizProps } from '../types'
import { DataRate, DataRateNotes, Qam } from './board'

export default function WifiDataRate({ values }: VizProps) {
  return <BoardViz boards={[DataRate, Qam]} values={values} stepMs={2000} notes={DataRateNotes} />
}
