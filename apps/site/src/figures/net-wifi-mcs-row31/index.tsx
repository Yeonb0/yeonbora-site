// 802.11n MCS 표에서 MCS 31 줄 (64-QAM · 5/6 · 4 streams · 600 Mbps) 을 두른 그림 (원본 case-study-wi-fi img_10)
// 원본 빨간 테두리는 포인트 노랑
import { McsTable } from '../wifi-mcs'

const P = 'fig-net-wifi-mcs-row31'

export default function NetWifiMcsRow31() {
  return (
    <div className={`${P}-wrap`}>
      <McsTable p={P} mark="31" />
    </div>
  )
}
