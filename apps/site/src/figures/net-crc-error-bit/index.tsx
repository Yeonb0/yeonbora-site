// 1-bit error 예 : T(x) · T'(x) · e(x) 손글씨 줄을 진짜 글자로 (원본 jk-0448)
// 원본 그대로 : 바뀐 bit 밑줄, e(x) 에서 아래 줄로 내려가는 화살표
const P = 'fig-net-crc-error-bit'

export default function NetCrcErrorBit() {
  return (
    <div className={`${P}-box`}>
      <div className={`${P}-row`}>
        <span className={`${P}-lhs`}>T(x)</span>
        <span>=</span>
        <span className={`${P}-bits`}>1011100</span>
      </div>
      <div className={`${P}-row`}>
        <span className={`${P}-lhs`}>T'(x)</span>
        <span>=</span>
        <span className={`${P}-bits`}>
          101<span className={`${P}-flip`}>0</span>100
        </span>
        <span className={`${P}-note`}>→ 1-bit error</span>
      </div>
      <div className={`${P}-row ${P}-e`}>
        <span className={`${P}-lhs`}>e(x)</span>
        <span>=</span>
        <span>
          x<sup>3</sup>
        </span>
      </div>
      <div className={`${P}-down`} aria-hidden="true">
        ↓
      </div>
      <div className={`${P}-row`}>
        <span>
          x<sup>0</sup> + 1 로 나눠떨어지지 않음
        </span>
      </div>
    </div>
  )
}
