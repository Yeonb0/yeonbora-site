// ALOHA throughput : S 는 성공적으로 수신한 frame 수, G 는 한 T_fr 마다 평균 frame 생성 수

export type Kind = 'pure' | 'slotted'

// Pure ALOHA : S = G × e^{-2G}
export const pureS = (G: number): number => G * Math.exp(-2 * G)

// Slotted ALOHA : S = G × e^{-G}
export const slottedS = (G: number): number => G * Math.exp(-G)

export const throughput = (kind: Kind, G: number): number => (kind === 'pure' ? pureS(G) : slottedS(G))

// 최적 G : Pure 는 1/2 (2 T_fr 마다 1개), Slotted 는 1 (1 T_fr 마다 1개)
export const peakG = (kind: Kind): number => (kind === 'pure' ? 0.5 : 1)

// 곡선을 n 구간으로 나눠 SVG path 로 (map 이 G · S 를 화면 좌표로 바꾼다)
export function curvePath(f: (G: number) => number, Gmax: number, n: number, map: (G: number, S: number) => [number, number]): string {
  let d = ''
  for (let i = 0; i <= n; i++) {
    const G = (Gmax * i) / n
    const [x, y] = map(G, f(G))
    d += `${i === 0 ? 'M' : 'L'}${+x.toFixed(2)} ${+y.toFixed(2)}`
  }
  return d
}
