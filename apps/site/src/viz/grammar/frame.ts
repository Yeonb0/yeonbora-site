// 단계 글 : 모든 시각화의 frames() 가 단계마다 채운다 (문법 2.4)
export interface FrameText {
  // 타임라인 아래 짧은 이름 (띄어쓰기 빼고 8자 안쪽) : "시작", "mid 5 확인"
  name: string
  // 설명 패널 제목 : 이번 단계에 일어난 일 한 문장
  title: string
  // 설명 본문 : 왜 그렇게 하는지 1 ~ 2문장
  body: string
  // 달라진 점 : 바뀐 값만 ("lo : 6")
  changes: string[]
  // HUD 숫자 3 ~ 4개
  hud: [label: string, value: string | number][]
}

export const NameMax = 8

// 빠진 글 · 너무 긴 이름 · HUD 개수를 찾는다 (frames() 테스트에서 쓴다)
export function frameTextProblems(f: FrameText): string[] {
  const Out: string[] = []
  if (!f.name.trim()) Out.push('name 없음')
  // 띄어쓰기는 세지 않는다 ("mid 10 확인" = 7자)
  else if ([...f.name.replace(/\s/g, '')].length > NameMax) Out.push(`name ${NameMax}자 넘음 : ${f.name}`)
  if (!f.title.trim()) Out.push('title 없음')
  if (!f.body.trim()) Out.push('body 없음')
  if (!Array.isArray(f.changes)) Out.push('changes 없음')
  if (f.hud.length < 3 || f.hud.length > 4) Out.push(`hud ${f.hud.length}개`)
  return Out
}
