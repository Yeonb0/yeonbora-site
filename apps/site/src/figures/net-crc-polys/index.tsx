// 표준 CRC 다항식 표 : Name · Polynomial · Application (원본 jk-0449)
import type { ReactNode } from 'react'
import { WordTable } from '../words'

const P = 'fig-net-crc-polys'

// 차수 목록 → x^a + x^b + … + 1 (위 첨자는 진짜 글자)
const poly = (Ds: number[]): ReactNode =>
  Ds.map((d, i) => (
    <span key={d} className={`${P}-term`}>
      {i > 0 && ' + '}
      {d === 0 ? '1' : d === 1 ? 'x' : (
        <>
          x<sup>{d}</sup>
        </>
      )}
    </span>
  ))

export default function NetCrcPolys() {
  return (
    <WordTable
      p={P}
      head={['Name', 'Polynomial', 'Application']}
      rows={[
        ['CRC-8', poly([8, 2, 1, 0]), 'ATM header'],
        ['CRC-10', poly([10, 9, 5, 4, 2, 0]), 'ATM AAL'],
        ['CRC-16', poly([16, 12, 5, 0]), 'HDLC'],
        ['CRC-32', poly([32, 26, 23, 22, 16, 12, 11, 10, 8, 7, 5, 4, 2, 1, 0]), 'LANs'],
      ]}
    />
  )
}
