// 손글씨 원본 그림 : 쪽 순서대로, 누르면 같은 화면 위에 크게 (원본이 없으면 글자로)
import { useState } from 'react'

export interface Scan {
  ref: string
  name: string | null
}

export function ScanPane({ scans }: { scans: Scan[] }) {
  const [zoom, setZoom] = useState<string | null>(null)
  if (scans.length === 0) return <p className="notice">원본 그림 없음</p>
  return (
    <div className="scans">
      {scans.map((s, i) => (
        <figure key={`${i}-${s.ref}`} className="scan">
          <figcaption className="scan-page">{i + 1}쪽</figcaption>
          {s.name ? <img src={s.name} alt={`${i + 1}쪽 원본`} loading="lazy" onClick={() => setZoom(s.name)} /> : <p className="scan-missing">원본 없음 ({s.ref})</p>}
        </figure>
      ))}
      {zoom && (
        <div className="scan-zoom" role="dialog" aria-label="원본 크게 보기" onClick={() => setZoom(null)}>
          <img src={zoom} alt="원본 크게" />
        </div>
      )}
    </div>
  )
}
