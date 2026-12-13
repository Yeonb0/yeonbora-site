// Simple parity check : 4-bit Dataword → 5-bit Codeword 16 줄 (원본 jk-0438)
// 원본은 8 줄 x (Datawords · Codewords) 두 벌을 한 표로, 여기서는 두 표를 나란히 두고 좁으면 위아래로
import { WordTable } from '../words'

const P = 'fig-net-parity-table'
const Left = [['0000', '00000'], ['0001', '00011'], ['0010', '00101'], ['0011', '00110'], ['0100', '01001'], ['0101', '01010'], ['0110', '01100'], ['0111', '01111']]
const Right = [['1000', '10001'], ['1001', '10010'], ['1010', '10100'], ['1011', '10111'], ['1100', '11000'], ['1101', '11011'], ['1110', '11101'], ['1111', '11110']]

export default function NetParityTable() {
  return (
    <div className={`${P}-pair`}>
      <WordTable p={P} head={['Datawords', 'Codewords']} code={[1]} rows={Left} />
      <WordTable p={P} head={['Datawords', 'Codewords']} code={[1]} rows={Right} />
    </div>
  )
}
