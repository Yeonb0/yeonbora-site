// 시리즈 목록 쪽 계산 : 글 위쪽 시리즈 목록을 PAGE_SIZE 편씩 나눈다
export const PAGE_SIZE = 5

export function pageCount(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size))
}

// 0부터 센 글 위치 → 0부터 센 쪽 (지금 글이 없으면 -1 이 들어오고 첫 쪽)
export function pageOf(index: number, size = PAGE_SIZE): number {
  return index < 0 ? 0 : Math.floor(index / size)
}

// 1부터 센 글 번호, 양끝 포함 (마지막 쪽은 실제 글 수까지)
export function pageRange(page: number, total: number, size = PAGE_SIZE): { from: number; to: number } {
  return { from: page * size + 1, to: Math.min(total, (page + 1) * size) }
}

export function needsPager(total: number, size = PAGE_SIZE): boolean {
  return total > size
}
