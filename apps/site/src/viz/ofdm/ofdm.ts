// OFDM 격자 : subcarrier (주파수) × symbol (시간), 802.11n 구성과 data rate 계산 (노트 값 그대로)

export type Bandwidth = 20 | 40
export type Gi = 'short' | 'long'

export interface OfdmInput {
  bandwidth: Bandwidth
  gi: Gi
  // spatial multiplexing 수
  streams: number
}

export interface OfdmParams {
  subcarriers: number
  data: number
  pilot: number
  // symbol 시간 (μs) · guard interval (μs)
  symbolUs: number
  giUs: number
  // 칸 하나가 나르는 bit (64QAM) · coding 비율 5/6 를 곱한 실제 data bit
  bitsPerCell: number
  dataBitsPerCell: number
  // 초당 symbol 수 (노트처럼 내림)
  symbolsPerSec: number
  streams: number
  rateMbps: number
}

const Table = {
  20: { subcarriers: 56, data: 52, pilot: 4 },
  40: { subcarriers: 114, data: 108, pilot: 8 },
} as const

export function ofdmParams(i: OfdmInput): OfdmParams {
  const T = Table[i.bandwidth]
  const SymbolUs = 3.2
  const GiUs = i.gi === 'short' ? 0.4 : 0.8
  const Bits = 6
  // 6 bit 중 5 bit 만 실제 data (coding 5/6)
  const DataBits = (Bits * 5) / 6
  const Period = SymbolUs + GiUs
  const Streams = Math.max(1, Math.round(i.streams))
  const Rate = DataBits * T.data * (1e6 / Period) * Streams
  return {
    ...T,
    symbolUs: SymbolUs,
    giUs: GiUs,
    bitsPerCell: Bits,
    dataBitsPerCell: DataBits,
    symbolsPerSec: Math.floor(1e6 / Period),
    streams: Streams,
    rateMbps: Math.round(Rate / 1e5) / 10,
  }
}

// pilot 이 놓일 subcarrier 줄 번호 : 위 아래로 고르게 퍼뜨린다
export function pilotRows(subcarriers: number, pilot: number): number[] {
  return Array.from({ length: pilot }, (_, j) => Math.floor(((j + 0.5) * subcarriers) / pilot))
}
