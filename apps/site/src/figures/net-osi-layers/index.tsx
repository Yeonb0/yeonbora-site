// OSI 7 계층 : 가운데 계층 칸, 왼쪽 데이터 단위, 오른쪽 계층마다 붙는 내용 (원본 jk-0156)
// 계층 칸 색 : 원본처럼 계층마다 다른 밝은 색 (2026-12-09 검토 메모). Role 밖이지만 palette.ts 견본에서만 고른다
// 오른쪽 내용 : 글자 나열 대신 실제 프레임 순서 (헤더가 앞에 붙음) 의 네모 블록으로 (2026-12-09 관리자 요청)
import { Navy, Purple, PurpleTint, Yellow } from '../../viz/palette'

const P = 'fig-net-osi-layers'

// 원본 순서 (7 보라 → 6 청보라 → 5 하늘 → 4 연두 → 3 노랑 → 2 주황 → 1 분홍) 에 가까운 견본, 위 글자는 Role.onPoint
export const Fills: Record<number, string> = {
  7: PurpleTint[12],
  6: PurpleTint[16],
  5: Navy[3],
  4: Navy[4],
  3: Yellow[0],
  2: Yellow[4],
  1: Purple.matteLilacRose,
}

// 블록 : 글자와 그 블록을 붙이는 계층 (색을 계층 칸과 맞춘다)
type Block = { text: string; layer: number; kind: string }
const Data: Block = { text: '데이터', layer: 5, kind: 'data' }
const Tcp: Block = { text: 'TCP헤더', layer: 4, kind: 'tcp' }
const Ip: Block = { text: 'IP헤더', layer: 3, kind: 'ip' }
const Mac: Block = { text: 'MAC주소', layer: 2, kind: 'mac' }

const Rows: { n: number; name: string; unit: string; Blocks: Block[]; bits?: string }[] = [
  { n: 7, name: '응용 계층', unit: '', Blocks: [] },
  { n: 6, name: '표현 계층', unit: '', Blocks: [] },
  { n: 5, name: '세션 계층', unit: '', Blocks: [Data] },
  { n: 4, name: '전송 계층', unit: '세그먼트', Blocks: [Tcp, Data] },
  { n: 3, name: '네트워크 계층', unit: '패킷', Blocks: [Ip, Tcp, Data] },
  { n: 2, name: '데이터 링크 계층', unit: '프레임', Blocks: [Mac, Ip, Tcp, Data] },
  { n: 1, name: '물리 계층', unit: '비트', Blocks: [], bits: '10101001010101010' },
]

export default function NetOsiLayers() {
  return (
    <div className={`${P}-grid`}>
      {Rows.map((r) => (
        <div key={r.n} className={`${P}-row`}>
          <span className={`${P}-unit`}>{r.unit}</span>
          <span className={`${P}-layer`} style={{ background: Fills[r.n] }}>
            <b className={`${P}-num`}>{r.n}</b>
            <span className={`${P}-name`}>{r.name}</span>
          </span>
          <span className={`${P}-data`}>
            {r.Blocks.map((b) => (
              <span key={b.kind} className={`${P}-blk ${P}-blk-${b.kind}`} style={{ background: Fills[b.layer] }}>
                {b.text}
              </span>
            ))}
            {r.bits && <span className={`${P}-blk ${P}-bits`}>{r.bits}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}
