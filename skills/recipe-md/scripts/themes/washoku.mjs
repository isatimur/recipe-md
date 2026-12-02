// Washoku: a Japanese home-cooking page. Mincho type on washi, indigo labels
// set wide, a vermilion seal with the first letter of the title, the category
// set vertically along the edge, and quiet hairlines.

const WASHI = '#f6f2e9';
const SUMI = '#1d1d1f';
const AI = '#243a5e';
const SHU = '#c23b2d';
const HAIR = 'rgba(29,29,31,.22)';
const SERIF = '"Shippori Mincho","Noto Naskh Arabic","Hiragino Mincho ProN","Yu Mincho",Georgia,serif';
const SANS = '"Zen Kaku Gothic New","Noto Naskh Arabic","Hiragino Sans","Yu Gothic",system-ui,sans-serif';

export default {
  id: 'washoku',
  label: 'Washoku',
  mood: 'Mincho type on washi, indigo labels set wide, a vermilion seal and vertical type.',
  fonts: {
    latin: ['Shippori+Mincho:wght@400;600;800', 'Zen+Kaku+Gothic+New:wght@400;500;700'],
    arabic: ['Noto+Naskh+Arabic:wght@400;700'],
    cjk: [],
  },
  css: `
.theme-washoku{background-color:${WASHI};color:${SUMI};font-family:${SERIF};line-height:1.55;
  background-image:repeating-linear-gradient(83deg,rgba(120,100,60,.035) 0 .25mm,transparent .25mm 2.9mm),repeating-linear-gradient(-71deg,rgba(120,100,60,.03) 0 .2mm,transparent .2mm 4.3mm),radial-gradient(ellipse at 20% 15%,rgba(255,255,255,.55),transparent 60%)}
.theme-washoku .sheet{padding:calc(var(--pk)*15mm) calc(var(--pk)*14mm) calc(var(--pk)*11mm);padding-inline-end:calc(var(--pk)*25mm)}
.theme-washoku .deco-a{display:block;position:absolute;top:calc(var(--pk)*30mm);bottom:calc(var(--pk)*14mm);inset-inline-end:calc(var(--pk)*15.5mm);width:.25mm;background:${HAIR}}
.theme-washoku .r-seal{display:grid;place-items:center;position:absolute;top:calc(var(--pk)*13mm);inset-inline-end:calc(var(--pk)*10mm);width:calc(var(--pk)*11.5mm);height:calc(var(--pk)*11.5mm);
  background:${SHU};color:${WASHI};font-family:${SERIF};font-weight:800;font-size:calc(var(--pk)*6.4mm);line-height:1;border-radius:calc(var(--pk)*1.3mm);
  box-shadow:inset 0 0 0 calc(var(--pk)*.55mm) ${SHU},inset 0 0 0 calc(var(--pk)*.85mm) ${WASHI};transform:rotate(-3deg);text-transform:uppercase}
.theme-washoku[dir=rtl] .r-cat{right:auto;left:calc(var(--pk)*12.3mm)}
.theme-washoku .r-cat{position:absolute;top:calc(var(--pk)*30mm);right:calc(var(--pk)*12.3mm);writing-mode:vertical-rl;font-family:${SANS};font-size:.72em;font-weight:500;letter-spacing:.32em;color:${AI};background:${WASHI};padding:.6em 0;max-height:calc(var(--h) - var(--pk) * 50mm);overflow:hidden}
.theme-washoku .r-title{font-weight:600;font-size:calc(var(--tk)*2.5em);line-height:1.18;letter-spacing:.03em;text-wrap:balance}
.theme-washoku .r-sub{font-family:${SANS};font-size:.84em;letter-spacing:.14em;color:${AI};margin-top:.55em}
.theme-washoku .r-head::after{content:"";display:block;width:2.4em;height:.5mm;background:${SHU};margin-top:1em}
.theme-washoku .r-head-small::after{margin-top:.5em}
.theme-washoku .r-story{margin-top:1.05em;line-height:1.85;color:#3b3b3e;font-size:.97em}
.theme-washoku .r-story p+p{margin-top:.5em}
.theme-washoku .r-meta{margin-top:1.15em;border-top:.25mm solid ${HAIR};border-bottom:.25mm solid ${HAIR};padding:.55em 0;gap:.4em 0}
.theme-washoku .r-meta div{padding:0 1.1em;border-inline-start:.25mm solid ${HAIR}}
.theme-washoku .r-meta div:first-child{border:0;padding-inline-start:0}
.theme-washoku .r-meta dt{font-family:${SANS};font-size:.6em;font-weight:500;letter-spacing:.24em;color:${AI}}
.theme-washoku .r-meta dd{font-size:1.08em;font-weight:600}
.theme-washoku .r-meta .fan{font-weight:400;font-size:.8em}
.theme-washoku .r-body{margin-top:1.3em;column-gap:calc(var(--pk)*8mm)}
.theme-washoku .r-h{display:flex;align-items:center;gap:.7em;font-family:${SANS};font-size:.7em;font-weight:700;letter-spacing:.34em;color:${AI};margin-bottom:.4em}
.theme-washoku .r-h::after{content:"";flex:1 1 auto;height:.25mm;background:${HAIR}}
.theme-washoku .r-sec{font-size:.88em;font-weight:600;color:${SHU};margin:.8em 0 .1em;letter-spacing:.05em}
.theme-washoku .r-ing li{display:flex;align-items:baseline;gap:.6em;padding:.32em 0;border-bottom:.2mm dotted ${HAIR};line-height:1.35}
.theme-washoku .r-ing .it{flex:1 1 auto;order:0}
.theme-washoku .r-ing .qu{order:1;flex:none;text-align:end;font-family:${SANS};font-size:.86em;font-weight:500;color:${AI};max-width:45%}
.theme-washoku .r-ing .nt{font-size:.86em;color:#5b5b60}
.theme-washoku .r-method li{display:grid;grid-template-columns:2em minmax(0,1fr);margin-bottom:.55em}
.theme-washoku .r-method .n{display:grid;place-items:center;width:1.55em;height:1.55em;border:.25mm solid ${AI};border-radius:50%;font-family:${SANS};font-size:.74em;font-weight:500;color:${AI};margin-top:.2em}
.theme-washoku .r-method p{line-height:1.75}
.theme-washoku .r-tips{margin-top:1.1em;padding:.75em 1em;background:rgba(36,58,94,.05);border-inline-start:.6mm solid ${SHU}}
.theme-washoku .r-tips li{line-height:1.65;font-size:.95em}
.theme-washoku .r-tips li+li{margin-top:.25em}
.theme-washoku .r-nutri{margin-top:1em}
.theme-washoku .r-nutri dl{gap:.2em 1.3em}
.theme-washoku .r-nutri div{display:flex;gap:.45em;align-items:baseline}
.theme-washoku .r-nutri dt{font-family:${SANS};font-size:.7em;letter-spacing:.1em;color:${AI}}
.theme-washoku .r-foot{padding-top:1.6em;font-family:${SANS};font-size:.74em;letter-spacing:.06em;color:#4a4a4f;background:linear-gradient(${HAIR},${HAIR}) 0 .8em/100% .25mm no-repeat}
.theme-washoku .r-source{font-family:${SERIF};font-size:1.25em;letter-spacing:.02em;color:${SUMI}}
.theme-washoku .r-note{margin-top:.3em}
.theme-washoku .folio{display:flex;justify-content:space-between;gap:1em;margin-top:.5em;letter-spacing:.2em}
.theme-washoku .folio-n{color:${SHU};font-weight:700}
.theme-washoku.cover .sheet{padding:calc(var(--pk)*20mm)}
.theme-washoku.cover .r-seal{position:static;width:calc(var(--pk)*22mm);height:calc(var(--pk)*22mm);font-size:calc(var(--pk)*13mm);margin-bottom:calc(var(--pk)*12mm);transform:rotate(-3deg);box-shadow:inset 0 0 0 calc(var(--pk)*1mm) ${SHU},inset 0 0 0 calc(var(--pk)*1.6mm) ${WASHI}}
.theme-washoku.cover .deco-a{top:calc(var(--pk)*14mm);bottom:auto;height:calc(var(--pk)*40mm);inset-inline-end:50%}
.theme-washoku .c-title{font-weight:600;font-size:calc(var(--tk)*3.2em);line-height:1.2;letter-spacing:.06em;text-wrap:balance}
.theme-washoku .c-sub{font-family:${SANS};font-size:.95em;letter-spacing:.24em;color:${AI};margin-top:1em}
.theme-washoku .c-rule{display:block;width:2.4em;height:.6mm;background:${SHU};margin:1.6em auto}
.theme-washoku .c-by{font-size:1.05em;letter-spacing:.12em}
.theme-washoku.contents .sheet,.theme-washoku.notes .sheet{padding-inline-end:calc(var(--pk)*14mm)}
.theme-washoku .k-title{display:flex;align-items:center;gap:.8em;font-family:${SANS};font-size:.9em;font-weight:700;letter-spacing:.4em;color:${AI};margin-bottom:1.4em}
.theme-washoku .k-title::after{content:"";flex:1 1 auto;height:.25mm;background:${HAIR}}
.theme-washoku .k-intro{line-height:1.85;color:#3b3b3e;margin-bottom:1.5em}
.theme-washoku .k-intro p+p{margin-top:.5em}
.theme-washoku .toc li{padding:.5em 0;font-size:1.04em}
.theme-washoku .toc-title{font-weight:600}
.theme-washoku .toc-cat{font-family:${SANS};font-size:.62em;letter-spacing:.2em;color:${AI};margin-inline-start:1em}
.theme-washoku .toc-n{font-family:${SANS};font-size:.85em;color:${SHU};font-weight:700}
.theme-washoku .notes-lines{border:.3mm solid rgba(194,59,45,.35);background-image:linear-gradient(to right,rgba(194,59,45,.28) .2mm,transparent .2mm),linear-gradient(to bottom,rgba(194,59,45,.28) .2mm,transparent .2mm);background-size:calc(var(--k)*7mm) calc(var(--k)*7mm)}
`,
};
