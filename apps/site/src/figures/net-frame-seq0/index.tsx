// 일련 번호를 붙인 프레임 : 0 · DATA · CRC 칸 (원본 jk-0458)
const P = 'fig-net-frame-seq0'

export default function NetFrameSeq0() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-name`}>Frame(0)</div>
      <div className={`${P}-row`}>
        <div className={`${P}-cell ${P}-seq`}>0</div>
        <div className={`${P}-cell ${P}-data`}>DATA</div>
        <div className={`${P}-cell ${P}-crc`}>CRC</div>
      </div>
    </div>
  )
}
