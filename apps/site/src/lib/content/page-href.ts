// 사이트 안 글 주소 끝에 / 를 붙인다
// 페이지는 /wiki/x/index.html 로 나가고 배포 (Cloudflare) 는 /wiki/x 를 /wiki/x/ 로 넘긴다
// 링크가 / 없이 걸려 있으면 검색엔진이 그 주소를 "리디렉션이 포함된 페이지" 로 따로 센다
export const pageHref = (href: string): string => {
  const Cut = href.search(/[?#]/)
  const Path = Cut < 0 ? href : href.slice(0, Cut)
  const Rest = Cut < 0 ? '' : href.slice(Cut)
  // 바깥 주소 · 이미 / 로 끝나는 주소 · 파일 (확장자) 은 그대로
  if (!Path.startsWith('/') || Path.startsWith('//') || Path.endsWith('/') || /\.[a-z0-9]+$/i.test(Path)) return href
  return `${Path}/${Rest}`
}
