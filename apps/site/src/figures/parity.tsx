// 2차원 parity 칸의 공용 조각 : 데이터 4 줄 x 7 칸 + Row parity 열 + Column parity 줄 (원본 그림 a · b · c · e 같은 값)
// 오류 칸은 테두리 칸, 화살표 (← 줄 · ↑ 열) 는 원본 자리 그대로
// CSS 는 그림마다 style.css 에 같은 규칙을 둔다 (클래스는 fig-<id>- 로 시작). 기준 파일 : net-parity-2d/style.css

export const Rows = ['11001111', '10111011', '01110010', '01010011']
export const ColRow = '01010101'

type Props = {
  p: string
  // 오류 칸 [줄, 칸] (줄 0 ~ 3, 칸 0 ~ 6)
  errs?: [number, number][]
  rowArrows?: number[]
  colArrows?: number[]
  labels?: boolean
  gray?: boolean
  caption: string
}

export function ParityPanel({ p, errs = [], rowArrows = [], colArrows = [], labels, gray, caption }: Props) {
  const isErr = (r: number, c: number) => errs.some(([a, b]) => a === r && b === c)
  const Arrows = rowArrows.length > 0
  const cell = (d: string, r: number, c: number) => {
    const Cls = [`${p}-c`, c === 7 && `${p}-par`, isErr(r, c) && `${p}-err`].filter(Boolean).join(' ')
    return (
      <span key={c} className={Cls}>
        {d}
      </span>
    )
  }
  return (
    <div className={`${p}-panel`}>
      <div className={`${p}-frame${gray ? ` ${p}-gray` : ''}`}>
        <div className={`${p}-grid${Arrows ? ` ${p}-arrows` : ''}${labels ? ` ${p}-labeled` : ''}`}>
          {Rows.map((Row, r) => (
            <div key={r} className={`${p}-row`}>
              {Row.split('').map((d, c) => cell(d, r, c))}
              {Arrows && <span className={`${p}-ra`}>{rowArrows.includes(r) ? '←' : ''}</span>}
            </div>
          ))}
          <div className={`${p}-hr`} />
          <div className={`${p}-row ${p}-colrow`}>
            {ColRow.split('').map((d, c) => cell(d, 4, c))}
            {Arrows && <span className={`${p}-ra`} />}
          </div>
          {colArrows.length > 0 && (
            <div className={`${p}-ca`}>
              {Array.from({ length: 8 }, (_, c) => (
                <span key={c}>{colArrows.includes(c) ? '↑' : ''}</span>
              ))}
            </div>
          )}
          {labels && (
            <>
              <span className={`${p}-rl`}>Row parities</span>
              <span className={`${p}-cl`}>Column parities</span>
            </>
          )}
        </div>
      </div>
      <p className={`${p}-cap`}>{caption}</p>
    </div>
  )
}
