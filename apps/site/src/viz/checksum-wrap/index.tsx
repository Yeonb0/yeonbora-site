// Checksum wrapped sum 단계형 시각화 : 자료는 board.ts (원본 error-detection-and-correction img_11 · img_12), 그리기는 ../board
import { BoardViz } from '../board'
import type { VizProps } from '../types'
import { ChecksumNotes, ChecksumWrap } from './board'

export default function ChecksumWrapViz({ values }: VizProps) {
  return <BoardViz boards={[ChecksumWrap]} values={values} stepMs={1600} notes={ChecksumNotes} />
}
