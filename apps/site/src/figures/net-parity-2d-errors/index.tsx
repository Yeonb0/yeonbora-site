// 2차원 parity 오류 : 하나는 parity 둘에, 둘은 parity 둘에 걸린다 (원본 jk-0440, b · c). 넓으면 나란히, 좁으면 위아래
import { ParityPanel } from '../parity'

const P = 'fig-net-parity-2d-errors'

export default function NetParity2dErrors() {
  return (
    <div className={`${P}-pair`}>
      <ParityPanel p={P} errs={[[1, 2]]} rowArrows={[1]} colArrows={[2]} caption="b. One error affects two parities" />
      <ParityPanel p={P} errs={[[1, 2], [1, 4]]} rowArrows={[]} arrowCol colArrows={[2, 4]} caption="c. Two errors affect two parities" />
    </div>
  )
}
