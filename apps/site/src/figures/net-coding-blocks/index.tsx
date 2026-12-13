// 오류 검출 · 정정 구조 : Sender Encoder → Unreliable transmission → Receiver Decoder (원본 jk-0434)
// 넓으면 원본처럼 좌우, 좁으면 위아래 (가운데 화살표가 아래를 향한다)
const P = 'fig-net-coding-blocks'

const Down = () => <span className={`${P}-v`} aria-hidden="true" />

export default function NetCodingBlocks() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-side`}>
        <div className={`${P}-who`}>Sender</div>
        <div className={`${P}-box`}>
          <div className={`${P}-name`}>Encoder</div>
          <div className={`${P}-b ${P}-msg`}>Message</div>
          <Down />
          <div className={`${P}-b`}>Generator</div>
          <Down />
          <div className={`${P}-b ${P}-mark`}>Message and redundancy</div>
        </div>
      </div>
      <div className={`${P}-link`}>
        <span className={`${P}-link-t`}>Unreliable transmission</span>
        <span className={`${P}-h`} aria-hidden="true" />
      </div>
      <div className={`${P}-side`}>
        <div className={`${P}-who`}>Receiver</div>
        <div className={`${P}-box ${P}-rx`}>
          <div className={`${P}-name`}>Decoder</div>
          <div className={`${P}-b ${P}-msg`}>Message</div>
          <div className={`${P}-up`}>
            <span className={`${P}-v`} aria-hidden="true" />
            <span className={`${P}-up-t`}>Correct or discard</span>
          </div>
          <div className={`${P}-b`}>Checker</div>
          <Down />
          <div className={`${P}-b ${P}-mark`}>Received information</div>
        </div>
      </div>
    </div>
  )
}
