// Modulo-2 덧셈 · 뺄셈 규칙 (원본 jk-0445 의 식 여덟 개) 을 연산표 두 개로
// 줄은 앞 수, 칸은 뒤 수. 받아올림 · 내림 없이 보통 계산과 달라지는 칸 (1 + 1 = 0, 0 − 1 = 1) 은 포인트 노랑
// 두 표의 칸이 똑같아서 덧셈과 뺄셈이 같은 연산임이 보인다
const P = 'fig-net-mod2-rules'

const Ops: { op: string; name: string; hot: [number, number] }[] = [
  { op: '+', name: '덧셈', hot: [1, 1] },
  { op: '−', name: '뺄셈', hot: [0, 1] },
]
const Res = [
  [0, 1],
  [1, 0],
]

export default function NetMod2Rules() {
  return (
    <div className={`${P}-pair`}>
      {Ops.map(({ op, name, hot }) => (
        <table key={op} className={`${P}-t`} aria-label={name}>
          <caption className={`${P}-cap`}>{name}</caption>
          <thead>
            <tr>
              <th className={`${P}-op`}>{op}</th>
              <th>0</th>
              <th>1</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((a) => (
              <tr key={a}>
                <th>{a}</th>
                {[0, 1].map((b) => (
                  <td key={b} className={hot[0] === a && hot[1] === b ? `${P}-hot` : undefined}>
                    {Res[a][b]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}
