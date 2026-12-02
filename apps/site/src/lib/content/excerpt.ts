// 공유 미리보기 · 검색 결과에 쓸 본문 요약 : 마크다운 기호 · 코드 · 수식 · 링크 대상을 걷어 낸 앞부분
const MAX = 120

export const excerpt = (body: string | undefined, max = MAX): string => {
  if (!body) return ''
  const Text = body
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/<!--[\s\S]*?-->|%%[\s\S]*?%%/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>\s*\[![^\]]*\][+-]?|>|[-*+]|\d+\.)\s*/gm, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$([^$]*)\$/g, '$1')
    .replace(/(\*\*|__|==|~~|\*|_)/g, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!|~=$>])/g, '$1')
    .replace(/^\s*[-|: ]+\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (Text.length <= max) return Text
  const Cut = Text.slice(0, max)
  const Space = Cut.lastIndexOf(' ')
  return `${Space > max * 0.6 ? Cut.slice(0, Space) : Cut}…`
}
