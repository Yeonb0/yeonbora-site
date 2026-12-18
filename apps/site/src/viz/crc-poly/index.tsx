// CRC bit 나눗셈과 다항식 나눗셈을 같은 장면으로 : 자료는 board.ts · ../crc-division/board.ts (원본 img_15), 그리기는 ../board
import { BoardViz } from '../board'
import { CrcBinary } from '../crc-division/board'
import type { VizProps } from '../types'
import { CrcPoly, CrcPolyNotes } from './board'

export default function CrcPolyViz({ values }: VizProps) {
  return <BoardViz boards={[CrcBinary, CrcPoly]} values={values} stepMs={2000} notes={CrcPolyNotes} />
}
