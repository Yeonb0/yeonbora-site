// 가변 길이 프레임 구조 : Flag · Header · Data · Trailer · Flag 칸과 Data 위 화살표 (원본 jk-0453)
const P = 'fig-net-frame-format'

// 양끝 세로 금 + 화살촉 : 가운데 선은 CSS 가 늘인다
const Head = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 10 12" aria-hidden="true" style={{ width: '10px', height: '12px', flex: 'none', transform: flip ? 'scaleX(-1)' : undefined }}>
    <path d="M1 0V12M1 6L9 2.5M1 6L9 9.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

export default function NetFrameFormat() {
  return (
    <div className={`${P}-grid`}>
      <div className={`${P}-span`}>
        <span>Data from upper layer</span>
        <span className={`${P}-arrow`}>
          <Head />
          <span className={`${P}-shaft`} />
          <Head flip />
        </span>
        <span>Variable number of bits</span>
      </div>
      <div className={`${P}-cell ${P}-flag ${P}-f1`}>01111110</div>
      <div className={`${P}-label ${P}-l1`}>Flag</div>
      <div className={`${P}-cell ${P}-part ${P}-head`}>Header</div>
      <div className={`${P}-cell ${P}-data`}>
        01111010110 <span className={`${P}-dots`}>•••</span> 11011110
      </div>
      <div className={`${P}-cell ${P}-part ${P}-trail`}>Trailer</div>
      <div className={`${P}-cell ${P}-flag ${P}-f2`}>01111110</div>
      <div className={`${P}-label ${P}-l2`}>Flag</div>
    </div>
  )
}
