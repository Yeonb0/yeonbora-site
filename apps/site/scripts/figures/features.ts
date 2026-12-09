// 그림 판정에 쓰는 픽셀 특징 : 작게 줄여 밝기 · 색 수 · 채도를 잰다
import sharp from 'sharp'

export interface Features {
  width: number
  height: number
  // 밝은 칸 (휘도 0.9 넘음) · 어두운 칸 (0.2 미만) 비율
  light: number
  dark: number
  // 4비트씩 줄인 색 가운데 1칸 넘게 나온 색 수 (사진은 많고 도식은 적다)
  colors: number
  // 평균 채도 (0 ~ 1)
  sat: number
}

const Side = 96

export async function readFeatures(file: string): Promise<Features> {
  const Img = sharp(file, { animated: false })
  const Meta = await Img.metadata()
  const { data: Data, info: Info } = await Img.clone()
    .flatten({ background: '#ffffff' })
    .resize(Side, Side, { fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const N = Info.width * Info.height
  let Light = 0
  let Dark = 0
  let Sat = 0
  const Bins = new Map<number, number>()
  for (let i = 0; i < N; i++) {
    const R = Data[i * 3] / 255
    const G = Data[i * 3 + 1] / 255
    const B = Data[i * 3 + 2] / 255
    const L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    if (L > 0.9) Light++
    if (L < 0.2) Dark++
    const Max = Math.max(R, G, B)
    const Min = Math.min(R, G, B)
    Sat += Max === 0 ? 0 : (Max - Min) / Max
    const K = ((Data[i * 3] >> 4) << 8) | ((Data[i * 3 + 1] >> 4) << 4) | (Data[i * 3 + 2] >> 4)
    Bins.set(K, (Bins.get(K) ?? 0) + 1)
  }
  let Colors = 0
  for (const c of Bins.values()) if (c > 1) Colors++
  const round = (v: number) => Math.round(v * 1000) / 1000
  return {
    width: Meta.autoOrient?.width ?? Meta.width ?? 0,
    height: Meta.autoOrient?.height ?? Meta.height ?? 0,
    light: round(Light / N),
    dark: round(Dark / N),
    colors: Colors,
    sat: round(Sat / N),
  }
}
