// WLAN 2.4 GHz 수신 성능 표 : Frequency range 와 DSSS · OFDM 속도별 RX sensitivity (원본 case-study-wi-fi img_2)
// 원본 아래에서 잘린 마지막 줄 (20 MHz channel spacing …) 은 읽을 수 없어 뺐다
// 칸은 CSS grid : 넓으면 Parameter 칸이 여러 줄을 묶고, 좁으면 묶음 위 한 줄로 올라간다
import { Fragment } from 'react'

const P = 'fig-net-wifi-rx-sensitivity'
const Head = ['Parameter', 'Condition/Notes', 'Minimum', 'Typical', 'Maximum', 'Unit']
const Groups: { name: string; rows: string[][] }[] = [
  { name: 'Frequency range', rows: [['–', '2400', '–', '2500', 'MHz']] },
  {
    name: 'RX sensitivity (8% PER for 1024 octet PSDU) ᵃ',
    rows: [
      ['1 Mbps DSSS', '–97.5', '–99.5', '–', 'dBm'],
      ['2 Mbps DSSS', '–93.5', '–95.5', '–', 'dBm'],
      ['5.5 Mbps DSSS', '–91.5', '–93.5', '–', 'dBm'],
      ['11 Mbps DSSS', '–88.5', '–90.5', '–', 'dBm'],
    ],
  },
  {
    name: 'RX sensitivity (10% PER for 1000 octet PSDU) at WLAN RF port ᵃ',
    rows: [
      ['6 Mbps OFDM', '–91.5', '–93.5', '–', 'dBm'],
      ['9 Mbps OFDM', '–90.5', '–92.5', '–', 'dBm'],
      ['12 Mbps OFDM', '–87.5', '–89.5', '–', 'dBm'],
      ['18 Mbps OFDM', '–85.5', '–87.5', '–', 'dBm'],
      ['24 Mbps OFDM', '–82.5', '–84.5', '–', 'dBm'],
      ['36 Mbps OFDM', '–80.5', '–82.5', '–', 'dBm'],
      ['48 Mbps OFDM', '–76.5', '–78.5', '–', 'dBm'],
      ['54 Mbps OFDM', '–75.5', '–77.5', '–', 'dBm'],
    ],
  },
]

export default function NetWifiRxSensitivity() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-title`}>Table 17. WLAN 2.4 GHz Receiver Performance Specifications</div>
      <div className={`${P}-grid`}>
        {Head.map((h, i) => (
          <div key={h} className={`${P}-h${i === 0 ? ` ${P}-param` : ''}`}>
            {h}
          </div>
        ))}
        {Groups.map((g) => (
          <Fragment key={g.name}>
            <div className={`${P}-param ${P}-name`} style={{ gridRow: `span ${g.rows.length}` }}>
              {g.name}
            </div>
            {g.rows.map((r) =>
              r.map((c, i) => (
                <div key={r[0] + i} className={i === 0 ? `${P}-cond` : `${P}-num`}>
                  {c}
                </div>
              )),
            )}
          </Fragment>
        ))}
      </div>
    </div>
  )
}
