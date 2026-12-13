// Example 2 : 2-bit Dataword → 5-bit Codeword 표 (원본 jk-0436)
import { WordTable } from '../words'

export default function NetCodeword5bit() {
  return <WordTable p="fig-net-codeword-5bit" head={['Dataword', 'Codeword']} code={[1]} rows={[['00', '00000'], ['01', '01011'], ['10', '10101'], ['11', '11110']]} />
}
