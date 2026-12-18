// 다중 접근 프로토콜 분류 (원본 medium-access-control img_1) : 위 상자 아래 세 갈래, 갈래마다 프로토콜 목록
// 넓으면 원본처럼 세 갈래가 나란히, 좁으면 위아래로 (왼쪽 세로줄에서 갈라진다)
const P = 'fig-net-mac-protocols'

const Groups: [string, string[]][] = [
  ['Random access protocols', ['ALOHA', 'CSMA', 'CSMA/CD', 'CSMA/CA']],
  ['Controlled-access protocols', ['Reservation', 'Polling', 'Token passing']],
  ['Channelization protocols', ['FDMA', 'TDMA', 'CDMA']],
]

export default function NetMacProtocols() {
  return (
    <div className={`${P}-wrap`}>
      <div className={`${P}-root`}>Multiple-access protocols</div>
      <div className={`${P}-cols`}>
        {Groups.map(([g, Items]) => (
          <div key={g} className={`${P}-col`}>
            <div className={`${P}-box`}>{g}</div>
            <ul className={`${P}-items`}>
              {Items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
