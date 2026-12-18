// 802.11n MCS Table : MCS Index 0 ~ 31 의 Type · Coding Rate · Spatial Streams · Data Rate (원본 case-study-wi-fi img_5)
import { McsTable } from '../wifi-mcs'

const P = 'fig-net-wifi-mcs-table'

export default function NetWifiMcsTable() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-title`}>802.11n MCS Table</div>
      <McsTable p={P} />
    </div>
  )
}
