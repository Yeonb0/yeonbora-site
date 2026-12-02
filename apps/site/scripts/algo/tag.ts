// 풀이 글 frontmatter 에 algos 를 기록하는 순수 함수

// 닫는 --- 줄의 시작 위치 (없으면 -1)
function closeIndex(text: string): number {
  if (!text.startsWith('---\n')) return -1
  const m = /\n---(?=\n|$)/.exec(text.slice(3))
  return m ? m.index + 3 + 1 : -1
}

// 둘째 --- 뒤 전부
export function bodyOf(text: string): string {
  const i = closeIndex(text)
  return i < 0 ? text : text.slice(i)
}

export function insertAlgos(text: string, Algos: string[]): string {
  const i = closeIndex(text)
  if (i < 0) throw new Error('frontmatter 가 없습니다')
  const Lines = text.slice(0, i).split('\n')
  // 기존 algos 블록 (그 줄과 이어지는 "  - " 줄) 제거
  const Kept: string[] = []
  for (let n = 0; n < Lines.length; n++) {
    if (Lines[n] === 'algos:' || Lines[n].startsWith('algos:')) {
      while (n + 1 < Lines.length && /^ {2}- /.test(Lines[n + 1])) n++
      continue
    }
    Kept.push(Lines[n])
  }
  const Block = ['algos:', ...Algos.map((a) => `  - ${a}`)]
  // 마지막 빈 문자열은 닫는 --- 앞의 개행
  const Tail = Kept[Kept.length - 1] === '' ? Kept.pop()! : ''
  const t = Kept.findIndex((l, k) => k > 0 && l.startsWith('tier:'))
  if (t >= 0) Kept.splice(t + 1, 0, ...Block)
  else Kept.push(...Block)
  Kept.push(Tail)
  return Kept.join('\n') + text.slice(i)
}
