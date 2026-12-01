// 하드 링크 : 이름 여러 개가 같은 아이노드를 가리키고, 연결 횟수가 0 이 되면 아이노드를 해제한다
// 명령 3가지만 읽는다 : echo 내용 > 이름 · ln 옛이름 새이름 · rm 이름

export interface State {
  // 이름 → 아이노드 번호
  names: Record<string, number>
  // 아이노드 번호 → 내용 (연결 횟수가 0 이 되면 사라짐)
  inodes: Record<number, string>
  // 방금 일어난 일
  cmd: string
  // 해제된 아이노드 (이번 장면에서)
  freed: number | null
}

export const linkCount = (s: State, ino: number) => Object.values(s.names).filter((n) => n === ino).length

export function parse(text: string): string[] {
  // 줄바꿈 또는 ; 로 나눈다 (설정 칸에서 한 줄로 쓰기 쉽게)
  return text.split(/[\n;]/).map((l) => l.trim()).filter(Boolean)
}

export function frames(Script: string[], firstInode = 67158084): State[] {
  const Out: State[] = [{ names: {}, inodes: {}, cmd: '', freed: null }]
  let Next = firstInode
  for (const Line of Script) {
    const S = Out[Out.length - 1]
    const names = { ...S.names }
    const inodes = { ...S.inodes }
    let freed: number | null = null
    let m: RegExpMatchArray | null
    if ((m = Line.match(/^echo\s+(.+?)\s*>\s*(\S+)$/))) {
      if (m[2] in names) throw new Error(`이미 있는 이름 : ${m[2]}`)
      names[m[2]] = Next
      inodes[Next] = m[1]
      Next++
    } else if ((m = Line.match(/^ln\s+(\S+)\s+(\S+)$/))) {
      if (!(m[1] in names)) throw new Error(`없는 이름 : ${m[1]}`)
      if (m[2] in names) throw new Error(`이미 있는 이름 : ${m[2]}`)
      names[m[2]] = names[m[1]]
    } else if ((m = Line.match(/^rm\s+(\S+)$/))) {
      if (!(m[1] in names)) throw new Error(`없는 이름 : ${m[1]}`)
      const Ino = names[m[1]]
      delete names[m[1]]
      if (!Object.values(names).includes(Ino)) {
        delete inodes[Ino]
        freed = Ino
      }
    } else throw new Error(`읽을 수 없는 명령 : ${Line}`)
    Out.push({ names, inodes, cmd: Line, freed })
  }
  return Out
}
