// 숫자를 읽은 소리의 끝 받침으로 조사를 고른다 (영 일 이 삼 사 오 육 칠 팔 구, 0 으로 끝나면 십 · 백 · 천)
const Final = ['ㅇ', 'ㄹ', '', 'ㅁ', '', '', 'ㄱ', 'ㄹ', 'ㄹ', '']
const last = (n: number) => Final[Math.abs(n) % 10]
export const eul = (n: number) => (last(n) ? '을' : '를')
export const ro = (n: number) => (last(n) && last(n) !== 'ㄹ' ? '으로' : '로')
export const eun = (n: number) => (last(n) ? '은' : '는')
export const ga = (n: number) => (last(n) ? '이' : '가')
export const wa = (n: number) => (last(n) ? '과' : '와')
