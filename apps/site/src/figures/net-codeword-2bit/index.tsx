// Example 1 : 2-bit Dataword → 3-bit Codeword 표 (원본 jk-0435)
import { WordTable } from '../words'

export default function NetCodeword2bit() {
  return <WordTable p="fig-net-codeword-2bit" head={['Datawords', 'Codewords']} code={[1]} rows={[['00', '000'], ['01', '011'], ['10', '101'], ['11', '110']]} />
}
