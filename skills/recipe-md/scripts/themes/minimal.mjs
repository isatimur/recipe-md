// Minimal: a Swiss kitchen sheet. Tight grotesk headline, monospaced amounts
// in a right-aligned column, hairlines, one tomato-red accent on white.

const INK = '#111111';
const GREY = '#6a6a6a';
const RED = '#e0412b';
const HAIR = '#dadada';
const MONO = '"JetBrains Mono","IBM Plex Sans Arabic","Noto Sans JP",ui-monospace,Menlo,monospace';

export default {
  id: 'minimal',
  label: 'Modern minimal',
  mood: 'Swiss grid: tight grotesk title, monospaced amounts, hairlines and one tomato red.',
  fonts: {
    latin: ['Schibsted+Grotesk:ital,wght@0,400..900;1,400', 'JetBrains+Mono:wght@400;600'],
    arabic: ['IBM+Plex+Sans+Arabic:wght@400;600;700'],
    cjk: ['Noto+Sans+JP:wght@400;700'],
  },
  css: `
.theme-minimal{background:#ffffff;color:${INK};font-family:"Schibsted Grotesk","IBM Plex Sans Arabic","Noto Sans JP","Helvetica Neue",Arial,sans-serif;line-height:1.4}
.theme-minimal .sheet{padding:calc(var(--pk)*12mm) calc(var(--pk)*12mm) calc(var(--pk)*9mm)}
.theme-minimal .r-head{border-top:calc(var(--pk)*1.3mm) solid ${INK};padding-top:.85em}
.theme-minimal .r-cat{font-family:${MONO};font-size:.7em;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${RED};margin-bottom:.9em}
.theme-minimal .r-title{font-weight:800;font-size:calc(var(--tk)*3.05em);line-height:.96;letter-spacing:-.035em;text-wrap:balance}
.theme-minimal .r-sub{font-size:1.14em;color:${GREY};margin-top:.5em;letter-spacing:-.01em}
.theme-minimal .r-head-small{border-top-width:calc(var(--pk)*.8mm);padding-top:.5em}
.theme-minimal .r-story{margin-top:1.05em;max-width:38em;color:#303030;line-height:1.5}
.theme-minimal .r-story p+p{margin-top:.45em}
.theme-minimal .r-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(5.4em,1fr));margin-top:1.25em;border-top:.3mm solid ${INK};border-bottom:.3mm solid ${INK}}
.theme-minimal .r-meta div{padding:.5em .7em .55em;border-inline-start:.25mm solid ${HAIR}}
.theme-minimal .r-meta div:first-child{border-inline-start:0;padding-inline-start:0}
.theme-minimal .r-meta dt{font-family:${MONO};font-size:.62em;letter-spacing:.08em;text-transform:uppercase;color:${GREY}}
.theme-minimal .r-meta dd{font-weight:700;font-size:1.2em;letter-spacing:-.02em;margin-top:.12em}
.theme-minimal .r-meta .fan{font-weight:400;font-size:.7em;color:${GREY}}
.theme-minimal .r-body{margin-top:1.4em;column-gap:calc(var(--pk)*8mm)}
.theme-minimal .r-h{font-family:${MONO};font-size:.68em;font-weight:600;letter-spacing:.1em;text-transform:uppercase;padding-bottom:.55em;border-bottom:.3mm solid ${INK}}
.theme-minimal .r-sec{font-weight:700;font-size:.9em;margin:.9em 0 .1em;color:${RED}}
.theme-minimal .r-ing li{display:grid;grid-template-columns:5.6em minmax(0,1fr);column-gap:.75em;padding:.36em 0;border-bottom:.2mm solid ${HAIR};line-height:1.3}
.theme-minimal .r-ing .qu{font-family:${MONO};font-size:.86em;font-weight:600;text-align:end;padding-top:.08em}
.theme-minimal .r-ing .nt{color:${GREY}}
.theme-minimal .r-method li{display:grid;grid-template-columns:2.1em minmax(0,1fr);padding:.5em 0;border-bottom:.2mm solid ${HAIR}}
.theme-minimal .r-method .n{font-family:${MONO};font-weight:600;font-size:.86em;color:${RED};padding-top:.1em}
.theme-minimal .r-method p{line-height:1.45}
.theme-minimal .r-tips{margin-top:1.2em;padding-inline-start:.95em;border-inline-start:calc(var(--pk)*1.1mm) solid ${RED}}
.theme-minimal .r-tips .r-h{border:0;padding-bottom:.3em}
.theme-minimal .r-tips li+li{margin-top:.3em}
.theme-minimal .r-nutri{margin-top:1.1em}
.theme-minimal .r-nutri dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(6em,1fr));gap:.4em 1em;margin-top:.5em}
.theme-minimal .r-nutri dt{font-family:${MONO};font-size:.62em;text-transform:uppercase;letter-spacing:.06em;color:${GREY}}
.theme-minimal .r-nutri dd{font-weight:700}
.theme-minimal .r-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.25em 1.5em;padding-top:1.7em;font-size:.8em;color:${GREY};background:linear-gradient(${INK},${INK}) 0 .9em/100% .3mm no-repeat}
.theme-minimal .r-source{color:${INK};font-weight:600}
.theme-minimal .r-note{font-family:${MONO};font-size:.86em}
.theme-minimal .folio{flex-basis:100%;display:flex;justify-content:space-between;gap:1em;font-family:${MONO};font-size:.86em;color:${GREY}}
.theme-minimal .folio-n{color:${RED};font-weight:600}
.theme-minimal .folio-row .folio{padding-top:.7em;border-top:.3mm solid ${INK};font-size:.7em}
.theme-minimal.cover .sheet{align-items:flex-start;justify-content:flex-end;text-align:start;padding-bottom:calc(var(--pk)*16mm)}
.theme-minimal.cover .deco-a{display:block;position:absolute;top:calc(var(--pk)*14mm);inset-inline-end:calc(var(--pk)*14mm);width:38%;aspect-ratio:1;border-radius:50%;background:${RED}}
.theme-minimal.cover .deco-b{display:block;position:absolute;top:calc(var(--pk)*14mm);inset-inline-start:calc(var(--pk)*12mm);width:calc(var(--pk)*14mm);height:calc(var(--pk)*1.3mm);background:${INK}}
.theme-minimal .c-title{font-weight:800;font-size:calc(var(--tk)*4.6em);line-height:.92;letter-spacing:-.045em;text-wrap:balance}
.theme-minimal .c-sub{font-size:1.3em;color:${GREY};margin-top:.6em;letter-spacing:-.01em}
.theme-minimal .c-rule{display:block;width:calc(var(--pk)*14mm);height:calc(var(--pk)*1.3mm);background:${RED};margin:1.8em 0 1em}
.theme-minimal .c-by{font-family:${MONO};font-size:.8em;letter-spacing:.06em;text-transform:uppercase}
.theme-minimal .k-title{font-weight:800;font-size:calc(var(--tk)*2.4em);letter-spacing:-.03em;padding-top:.4em;border-top:calc(var(--pk)*1.3mm) solid ${INK};margin-bottom:.8em}
.theme-minimal .k-intro{max-width:36em;color:#303030;margin-bottom:1.3em;line-height:1.5}
.theme-minimal .k-intro p+p{margin-top:.45em}
.theme-minimal .toc{border-top:.3mm solid ${INK}}
.theme-minimal .toc li{padding:.55em 0;border-bottom:.2mm solid ${HAIR};font-size:1.02em}
.theme-minimal .toc-title{font-weight:600}
.theme-minimal .toc-cat{display:block;font-family:${MONO};font-size:.62em;letter-spacing:.06em;text-transform:uppercase;color:${GREY};margin-top:.1em}
.theme-minimal .toc-dots{visibility:hidden}
.theme-minimal .toc-n{font-family:${MONO};color:${RED};font-weight:600}
.theme-minimal .notes-lines{margin-top:.6em;background-image:radial-gradient(${HAIR} .32mm,transparent .4mm);background-size:calc(var(--k)*5mm) calc(var(--k)*5mm)}
`,
};
