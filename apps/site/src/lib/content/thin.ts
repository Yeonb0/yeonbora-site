// 본문이 거의 없는 노트 : 검색엔진이 "Soft 404" (내용 없는 페이지) 로 보고 색인을 거절한다
// 이런 노트는 사이트에는 그대로 두고 noindex 를 붙이며 sitemap 에서 뺀다
import { excerpt } from './excerpt'

// 글자 수 (공백 · 마크다운 기호 제외) 가 이보다 적으면 얇은 노트
export const ThinChars = 40

// 코드 · 수식 · 그림 · 시각화는 글자 수로 재지 않고 내용이 있는 것으로 본다
const RichRe = /```|~~~|\$\$|!\[|<(img|iframe|svg|video)\b/

export const isThin = (body: string | undefined): boolean => {
  const Md = (body ?? '').replace(/^---[\s\S]*?---/, '').replace(/%%[\s\S]*?%%/g, '')
  if (RichRe.test(Md)) return false
  return excerpt(Md, Infinity).replace(/\s/g, '').length < ThinChars
}
