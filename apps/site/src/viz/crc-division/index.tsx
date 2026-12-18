// CRC 나눗셈 단계형 시각화 : 자료는 board.ts (원본 error-detection-and-correction img_14), 그리기는 ../board
import { BoardViz } from '../board'
import type { VizProps } from '../types'
import { CrcBinary, CrcNotes } from './board'

export default function CrcDivision({ values }: VizProps) {
  return <BoardViz boards={[CrcBinary]} values={values} stepMs={1800} notes={CrcNotes} />
}
