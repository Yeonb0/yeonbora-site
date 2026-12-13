// Modulo-2 덧셈 · 뺄셈 규칙 두 줄 : 슬라이드 글을 진짜 글자로 (원본 jk-0445)
const P = 'fig-net-mod2-rules'

const Rows = [
  ['0 + 0 = 0', '0 + 1 = 1', '1 + 0 = 1', '1 + 1 = 0'],
  ['0 − 0 = 0', '0 − 1 = 1', '1 − 0 = 1', '1 − 1 = 0'],
]

export default function NetMod2Rules() {
  return (
    <div className={`${P}-box`}>
      {Rows.map((r, i) => (
        <p key={i} className={`${P}-row`}>
          {r.map((e, j) => (
            <span key={j} className={`${P}-eq`}>
              {e}
              {j < r.length - 1 && ','}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}
