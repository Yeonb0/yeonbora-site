// 수직선 배치 : 무대 폭 (px) 에 맞춰 칸 크기 · 간격을 정한다 (360 px 에서도 글자 크기 유지)
export interface Layout {
  c: number
  gap: number
  x0: number
  // 칸 위 끝 y · 무대 높이 · 칸 숫자 크기 · 인덱스 크기
  top: number
  h: number
  font: number
  idxFont: number
  cx: (i: number) => number
  left: (i: number) => number
}

export function layout(w: number, n: number): Layout {
  const Narrow = w < 480
  // 가장자리 여백은 칩 반폭 (mid 22) 보다 넓게
  const Pad = Narrow ? 12 : 26
  const Gap = Narrow ? 2 : 6
  const C = Math.max(16, Math.min(54, Math.floor((w - Pad * 2 - Gap * (n - 1)) / n)))
  const X0 = (w - (n * C + (n - 1) * Gap)) / 2
  const Top = 64
  const left = (i: number) => X0 + i * (C + Gap)
  return {
    c: C,
    gap: Gap,
    x0: X0,
    top: Top,
    h: Top + C + 112,
    font: C < 26 ? 11 : C < 36 ? 14 : 17,
    idxFont: C < 26 ? 10 : 11,
    cx: (i) => left(i) + C / 2,
    left,
  }
}
