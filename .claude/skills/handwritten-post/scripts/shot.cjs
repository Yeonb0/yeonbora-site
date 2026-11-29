// 작업대 묶음 (.drafts-dist) 을 서버 없이 띄워 화면 확인 : node shot.cjs <.drafts-dist 경로> <저장 폴더>
// 넓은 화면 (원본 | 글) 1장 + 휴대폰 (글 · 원본 전환) 2장, 수식 오류 · 화면 오류 수를 출력한다
const { chromium, devices } = require('playwright')
const fs = require('fs')
const path = require('path')

const [Root, Out] = process.argv.slice(2)
if (!Root || !Out) {
  console.error('사용법 : node shot.cjs <.drafts-dist> <저장 폴더>')
  process.exit(1)
}
fs.mkdirSync(Out, { recursive: true })
const Types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' }

// 파일을 bench.local 주소로 내준다 (data/*.json fetch 가 file:// 에서는 막히므로)
const serve = (ctx, Missing) =>
  ctx.route('http://bench.local/**', (r) => {
    const P = path.join(Root, decodeURIComponent(new URL(r.request().url()).pathname))
    if (fs.existsSync(P)) return r.fulfill({ body: fs.readFileSync(P), contentType: Types[path.extname(P)] || 'application/octet-stream' })
    Missing.push(P)
    return r.fulfill({ status: 404 })
  })

;(async () => {
  const B = await chromium.launch()
  const Errors = []
  const Missing = []

  const Desk = await B.newContext({ viewport: { width: 1280, height: 900 } })
  await serve(Desk, Missing)
  const P1 = await Desk.newPage()
  P1.on('pageerror', (e) => Errors.push(e.message))
  await P1.goto('http://bench.local/index.html')
  await P1.waitForTimeout(2000)
  await P1.screenshot({ path: path.join(Out, 'desk.png') })
  const Katex = await P1.evaluate(() => document.querySelectorAll('.katex-error').length)

  const Phone = await B.newContext({ ...devices['iPhone 13'] })
  await serve(Phone, Missing)
  const P2 = await Phone.newPage()
  await P2.goto('http://bench.local/index.html')
  await P2.waitForTimeout(2000)
  await P2.screenshot({ path: path.join(Out, 'phone-post.png') })
  const Tab = await P2.$('.review-tabs button:first-child')
  if (Tab) {
    await Tab.click()
    await P2.waitForTimeout(300)
    await P2.screenshot({ path: path.join(Out, 'phone-scan.png') })
  }

  console.log(JSON.stringify({ katexErrors: Katex, pageErrors: Errors, missing: Missing.length }))
  await B.close()
})()
