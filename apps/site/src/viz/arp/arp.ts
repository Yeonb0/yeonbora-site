// ARP : 모르면 broadcast 로 묻고, 그 IP 를 가진 host 만 자기 MAC 주소로 답한다
export interface Host {
  ip: string
  mac?: string
  role: 'asker' | 'target' | 'other'
}

const Neighbors = ['141.23.56.21', '141.23.56.22', '141.23.56.24', '141.23.56.25', '141.23.56.26']

// 0 번이 묻는 host, target 은 1 ~ count - 1 번 자리
export function arpHosts(count: number, target: number, ip: string, mac: string): Host[] {
  const N = Math.max(3, Math.round(count))
  const T = Math.min(Math.max(Math.round(target), 1), N - 1)
  const Free = Neighbors.filter((x) => x !== ip)
  let j = 0
  return Array.from({ length: N }, (_, i): Host => {
    if (i === T) return { ip, mac, role: 'target' }
    return { ip: Free[j++], role: i === 0 ? 'asker' : 'other' }
  })
}

// 물은 IP 를 가진 host 번호 (묻는 host 는 뺀다)
export function responders(Hosts: Host[], askIp: string): number[] {
  return Hosts.flatMap((h, i) => (i > 0 && h.ip === askIp ? [i] : []))
}

export type ArpKind = 'idle' | 'broadcast' | 'filter' | 'reply'
export interface ArpFrame {
  kind: ArpKind
}

export function arpFrames(Hosts: Host[], askIp: string): ArpFrame[] {
  const Kinds: ArpKind[] = ['idle', 'broadcast', 'filter']
  if (responders(Hosts, askIp).length > 0) Kinds.push('reply')
  return Kinds.map((kind) => ({ kind }))
}
