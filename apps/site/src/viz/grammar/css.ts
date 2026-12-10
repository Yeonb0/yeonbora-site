// 문법 공용 css : 판 배치 · 격자 무대 · 움직임. 색은 Board 가 CSS 변수로 넣는다 (algoTheme Grammar)
import { NumFont } from '../algoTheme'
import { EaseInOut, EaseOut } from '../motion'

export const GrammarCss = `
.vg-board{container-type:inline-size;box-sizing:border-box;width:100%;background:var(--vg-bg);color:var(--vg-fg);border:1px solid var(--vg-line);border-radius:12px;overflow:hidden;word-break:keep-all;overflow-wrap:break-word;outline:none}
.vg-board:focus-visible{box-shadow:0 0 0 2px var(--vg-point)}
.vg-board *{box-sizing:border-box;min-width:0}
.vg-grid{display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"hud" "stage" "panel" "tl"}
@container (min-width:700px){.vg-grid{grid-template-columns:minmax(0,1fr) 260px;grid-template-areas:"hud hud" "stage panel" "tl tl"}}
.vg-hud{grid-area:hud;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:12px 12px 0}
.vg-hud.n3{grid-template-columns:repeat(3,minmax(0,1fr))}
@container (max-width:340px){.vg-hud{grid-template-columns:repeat(2,minmax(0,1fr))}}
.vg-metric{border:1px solid var(--vg-line);border-radius:10px;padding:6px 10px;background:var(--vg-surface);box-shadow:2.5px 2.5px 0 var(--vg-shadow)}
.vg-metric small{display:block;color:var(--vg-dim);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vg-metric strong{font-family:${NumFont};font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.vg-stage{grid-area:stage;position:relative;margin:12px 8px;border:1px solid var(--vg-line);border-radius:10px;background:var(--vg-bg);overflow:hidden}
.vg-stage::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:repeating-linear-gradient(30deg,var(--vg-grid) 0 1px,transparent 1px 22px),repeating-linear-gradient(150deg,var(--vg-grid) 0 1px,transparent 1px 22px);-webkit-mask-image:radial-gradient(ellipse at center,#000 30%,transparent 78%);mask-image:radial-gradient(ellipse at center,#000 30%,transparent 78%)}
.vg-stage svg{position:relative}
.vg-legend{position:relative;display:flex;flex-wrap:wrap;gap:4px 12px;padding:0 12px 10px;font-size:12px;color:var(--vg-dim)}
.vg-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-2px;border:1.2px solid}
.vg-panel{grid-area:panel;margin:12px 12px 0;display:flex;flex-direction:column;gap:8px}
@container (min-width:700px){.vg-panel{margin:12px 12px 12px 0}}
.vg-count{font-family:${NumFont};font-size:12px;color:var(--vg-dim)}
.vg-panel h3{margin:0;font-size:17px;line-height:1.4;font-weight:800;color:var(--vg-fg)}
.vg-panel p{margin:0;font-size:14px;line-height:1.65;color:var(--vg-fg)}
.vg-changes{border-top:1px solid var(--vg-line);padding-top:8px}
.vg-changes h4{margin:0 0 4px;font-size:12px;color:var(--vg-dim);font-weight:700}
.vg-changes ul{margin:0;padding:0;list-style:none;display:grid;gap:4px}
.vg-changes li{font-family:var(--font-code,ui-monospace,monospace);font-size:13px;padding-left:14px;position:relative}
.vg-changes li::before{content:"";position:absolute;left:0;top:7px;width:6px;height:6px;border-radius:2px;background:var(--vg-primary)}
.vg-ctl{display:flex;gap:8px;align-items:center;margin-top:4px}
.vg-ctl button{width:44px;height:44px;min-height:44px;padding:0;display:grid;place-items:center;background:none;border:1px solid var(--vg-line);border-radius:10px;color:var(--vg-fg);cursor:pointer;touch-action:manipulation}
.vg-ctl button.play{border-color:var(--vg-primary)}
.vg-ctl button:disabled{opacity:.35;cursor:default}
.vg-keys{font-size:11px;color:var(--vg-dim);margin-left:auto;white-space:nowrap}
.vg-keys kbd{font-family:var(--font-code,ui-monospace,monospace);border:1px solid var(--vg-line);border-radius:4px;padding:0 4px}
.vg-tl{grid-area:tl;display:flex;gap:2px;overflow-x:auto;padding:10px 8px 12px;margin-top:12px;border-top:1px solid var(--vg-line);scrollbar-width:thin}
.vg-tl button{flex:none;font:inherit;background:none;border:0;color:var(--vg-dim);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px;min-height:44px;padding:4px 2px}
.vg-tl .dot{width:24px;height:24px;border-radius:50%;border:1.2px solid var(--vg-line);display:grid;place-items:center;font-family:${NumFont};font-size:11px}
.vg-tl .past .dot{border-color:var(--vg-primary);color:var(--vg-fg)}
.vg-tl .now{color:var(--vg-fg)}
.vg-tl .now .dot{border-color:var(--vg-point);background:var(--vg-point);color:var(--vg-on-point);font-weight:700}
.vg-tl .nm{font-size:11px;white-space:nowrap}
.vg-board button:focus-visible{outline:2px solid var(--vg-point);outline-offset:2px}
.vg-mv{transition:transform var(--vg-ms) ${EaseInOut},opacity var(--vg-ms) ${EaseOut}}
.vg-fd{transition:opacity var(--vg-ms) ${EaseOut}}
.vg-band{transform-box:fill-box;transform-origin:left center}
@media (prefers-reduced-motion:reduce){.vg-mv,.vg-fd{transition:none}}
`
