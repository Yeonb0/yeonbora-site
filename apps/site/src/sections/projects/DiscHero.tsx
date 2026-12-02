// 프로젝트 페이지 머리의 CD : 방 TV 속 CD 와 같은 72 x 72 도트 디스크를 천천히 돌린다
import { useEffect, useRef } from 'react'
import { blankArt, loadArt } from './art'
import { DiscSize, drawDisc } from './disc'
import type { ProjectId } from './types'

interface Props {
  id: ProjectId
  color: string
  // 화면 읽기용 이름
  name: string
  // 돌리지 않고 한 장만 그린다 (프로필 작품 카드 : 호버하면 CSS 로 살짝 돌린다)
  still?: boolean
}

// 초당 회전 각도 : 방에서 고른 CD 가 도는 빠르기와 비슷하게
const DegPerSec = 40
// 빛은 왼쪽 위에서 온다
const Light = -2.3

export default function DiscHero({ id, color, name, still = false }: Props) {
  const Ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const Cv = Ref.current
    const Ctx = Cv?.getContext('2d')
    if (!Cv || !Ctx) return
    const Reduce = still || matchMedia('(prefers-reduced-motion: reduce)').matches
    const Img = Ctx.createImageData(DiscSize, DiscSize)
    let Art = blankArt(color)
    let Raf = 0
    let Alive = true
    const draw = (t: number) => {
      drawDisc(Img.data, Art, Reduce ? 0 : ((t / 1000) * DegPerSec) % 360, Light)
      Ctx.putImageData(Img, 0, 0)
      if (!Reduce) Raf = requestAnimationFrame(draw)
    }
    loadArt(id)
      .then((a) => {
        if (!Alive) return
        Art = a
        if (Reduce) draw(0)
      })
      .catch(() => {})
    Raf = requestAnimationFrame(draw)
    return () => {
      Alive = false
      cancelAnimationFrame(Raf)
    }
  }, [id, color, still])

  return <canvas className="disc-hero" ref={Ref} width={DiscSize} height={DiscSize} role="img" aria-label={`${name} CD`} />
}
