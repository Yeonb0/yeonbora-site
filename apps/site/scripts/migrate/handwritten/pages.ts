// GoodNotes PDF → 쪽별 PNG (poppler pdftoppm) : p01.png, p02.png … (100쪽 이상이면 세 자리)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, renameSync } from 'node:fs'
import { join } from 'node:path'

const Prefix = 'tmp'

// pdftoppm 이 만든 tmp-<번호>.png 를 쪽 순서대로 p<번호>.png 로
export function pageRenames(Files: string[]): [string, string][] {
  const Pages = Files.map((f) => ({ f, m: new RegExp(`^${Prefix}-(\\d+)\\.png$`).exec(f) }))
    .filter((p) => p.m)
    .map((p) => ({ f: p.f, n: Number(p.m![1]) }))
    .sort((a, b) => a.n - b.n)
  const Width = Math.max(2, String(Pages.at(-1)?.n ?? 0).length)
  return Pages.map((p) => [p.f, `p${String(p.n).padStart(Width, '0')}.png`])
}

export function splitPages(pdf: string, outDir: string, dpi = 150): string[] {
  if (!existsSync(pdf)) throw new Error(`PDF 없음 : ${pdf}`)
  mkdirSync(outDir, { recursive: true })
  if (readdirSync(outDir).some((f) => /^p\d+\.png$/.test(f))) throw new Error(`이미 쪽 그림이 있음 : ${outDir}`)
  execFileSync('pdftoppm', ['-r', String(dpi), '-png', pdf, join(outDir, Prefix)], { stdio: 'inherit' })
  const Renames = pageRenames(readdirSync(outDir))
  for (const [from, to] of Renames) renameSync(join(outDir, from), join(outDir, to))
  return Renames.map(([, to]) => to)
}
