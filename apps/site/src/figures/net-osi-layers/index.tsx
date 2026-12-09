// OSI 7 계층 : 가운데 계층 칸, 왼쪽 데이터 단위, 오른쪽 계층마다 붙는 내용 (원본 jk-0156)
const P = 'fig-net-osi-layers'

const Rows: { n: number; name: string; unit: string; data: string }[] = [
  { n: 7, name: '응용 계층', unit: '', data: '' },
  { n: 6, name: '표현 계층', unit: '', data: '' },
  { n: 5, name: '세션 계층', unit: '', data: '데이터' },
  { n: 4, name: '전송 계층', unit: '세그먼트', data: '데이터 / TCP헤더' },
  { n: 3, name: '네트워크 계층', unit: '패킷', data: '데이터 / TCP헤더 / IP헤더' },
  { n: 2, name: '데이터 링크 계층', unit: '프레임', data: '데이터 / TCP헤더 / IP헤더 / MAC주소' },
  { n: 1, name: '물리 계층', unit: '비트', data: '10101001010101010' },
]

export default function NetOsiLayers() {
  return (
    <div className={`${P}-grid`}>
      {Rows.map((r) => (
        <div key={r.n} className={`${P}-row`}>
          <span className={`${P}-unit`}>{r.unit}</span>
          <span className={`${P}-layer`}>
            <b className={`${P}-num`}>{r.n}</b>
            <span className={`${P}-name`}>{r.name}</span>
          </span>
          <span className={`${P}-data`}>{r.data}</span>
        </div>
      ))}
    </div>
  )
}
