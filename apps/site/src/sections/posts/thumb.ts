// 목록 카드 썸네일 : 글 본문의 첫 이미지 (마크다운 ![](경로) 또는 Obsidian ![[그림.png]])

const ImageExt = /\.(png|jpe?g|gif|webp|svg|avif)$/i
const ImageRe = /!\[\[([^\[\]\n|#]+)(?:[|#][^\]\n]*)?\]\]|!\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))[^)]*\)/g

export interface ImageRef {
  url: string
  // true 면 ![[이름]] : 볼트 안 파일 이름으로 찾아야 한다
  embed: boolean
}

// 본문 이미지를 나온 순서대로 : 첫 이미지가 장식 (구분선) 이면 다음 것을 쓸 수 있게 모두 돌려준다
export const images = (body: string): ImageRef[] => {
  const Text = body.replace(/```[\s\S]*?```/g, ' ').replace(/%%[\s\S]*?%%/g, ' ')
  const Out: ImageRef[] = []
  for (const M of Text.matchAll(ImageRe)) {
    if (M[1] !== undefined) {
      const Name = M[1].trim()
      if (ImageExt.test(Name)) Out.push({ url: Name, embed: true })
      continue
    }
    Out.push({ url: (M[2] ?? M[3]).trim(), embed: false })
  }
  return Out
}

export const firstImage = (body: string): ImageRef | null => images(body)[0] ?? null

// 썸네일로 쓰기엔 너무 납작한 그림 : Notion 구분선 (하얀리본라인3.png, 2096 × 58) 같은 장식
// 정사각 썸네일로 자르면 하얀 얼룩만 남는다
export const MaxThumbRatio = 4
export const isDecoration = (width: number, height: number) => height <= 0 || width / height > MaxThumbRatio || height / width > MaxThumbRatio

// 글 파일 (프로젝트 기준 경로) 에서 본 상대 경로를 '/src/...' 꼴로 : import.meta.glob 의 키와 같다
export const resolveImage = (filePath: string, url: string): string => {
  const Parts = filePath.split(/[\\/]/).slice(0, -1)
  for (const S of decodeURI(url).split('/')) {
    if (S === '..') Parts.pop()
    else if (S && S !== '.') Parts.push(S)
  }
  return '/' + Parts.join('/')
}
