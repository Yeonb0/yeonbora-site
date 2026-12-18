// CSMA 세 종류 비교표 (원본 medium-access-control img_9) : 1-persistent · Non-persistent · p-persistent
import type { ReactNode } from 'react'
const P = 'fig-net-csma-persistence'

const Rows: [string, string, string, ReactNode][] = [
  ['channel idle', 'transmit immediately', 'transmit immediately', <>transmit with prob. <i>p</i></>],
  ['channel busy', 'keep sensing', 'wait random time, then sense again', 'keep sensing'],
  ['collision probability', 'high', 'low', 'medium'],
  ['channel utilization', 'high (aggressive)', 'low (conservative)', 'balanced'],
]

const Heads = ['1-persistent', 'Non-persistent', 'p-persistent']

export default function NetCsmaPersistence() {
  return (
    <div>
      <Table />
      {/* 좁은 화면 : 종류마다 카드 하나 (같은 칸을 세로로) */}
      <div className={`${P}-cards`}>
        {Heads.map((h, i) => (
          <dl key={h} className={`${P}-card`}>
            <dt className={`${P}-name`}>{h}</dt>
            {Rows.map((r) => (
              <div key={r[0]} className={`${P}-pair`}>
                <dt>{r[0]}</dt>
                <dd>{r[i + 1]}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </div>
  )
}

function Table() {
  return (
    <table className={`${P}-table`}>
      <thead>
        <tr>
          <th />
          {Heads.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Rows.map(([h, ...Cells]) => (
          <tr key={h}>
            <th scope="row">{h}</th>
            {Cells.map((c, i) => (
              <td key={i}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
