// Seventies: a 1970s cookbook page. Fat soft serif with a gold drop shadow,
// harvest stripes in orange, gold and avocado, rounded panels, numbered dots.

const PAPER = '#fbf2de';
const BROWN = '#3a2316';
const ORANGE = '#cf5a1d';
const GOLD = '#e2a62e';
const AVOCADO = '#77822f';
const SOFT = 'font-variation-settings:"SOFT" 100,"WONK" 0';
const DISPLAY = '"Fraunces","Lalezar","Zen Maru Gothic",Cooper,"Cooper Black",Georgia,serif';
const STRIPES = `linear-gradient(to bottom,${ORANGE} 0 33.4%,${GOLD} 33.4% 66.7%,${AVOCADO} 66.7% 100%)`;

export default {
  id: 'seventies',
  label: '1970s cookbook',
  mood: 'Soft fat serif with a gold shadow, harvest stripes, rounded panels and orange dots.',
  fonts: {
    latin: ['Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..900,0..100,0..1;1,9..144,300..900,0..100,0..1'],
    arabic: ['Lalezar', 'Noto+Naskh+Arabic:wght@400;700'],
    cjk: ['Zen+Maru+Gothic:wght@400;700'],
  },
  css: `
.theme-seventies{background:${PAPER};color:${BROWN};font-family:"Fraunces","Noto Naskh Arabic","Zen Maru Gothic",Georgia,serif;${SOFT};line-height:1.42}
.theme-seventies .sheet{padding:calc(var(--pk)*17mm) calc(var(--pk)*12mm) calc(var(--pk)*12mm)}
.theme-seventies .deco-a{display:block;position:absolute;top:0;left:0;right:0;height:calc(var(--pk)*7.5mm);background:${STRIPES}}
.theme-seventies .deco-b{display:block;position:absolute;bottom:0;left:0;right:0;height:calc(var(--pk)*4.2mm);background:${STRIPES};transform:scaleY(-1)}
.theme-seventies .r-cat{display:inline-block;background:${AVOCADO};color:${PAPER};font-size:.7em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;padding:.35em 1em .3em;border-radius:99em;margin-bottom:.7em}
.theme-seventies .r-title{font-family:${DISPLAY};font-weight:900;font-variation-settings:"SOFT" 100,"WONK" 1,"opsz" 144;font-size:calc(var(--tk)*3em);line-height:.95;letter-spacing:-.01em;color:${ORANGE};text-shadow:.055em .055em 0 ${GOLD};text-wrap:balance}
.theme-seventies .r-sub{font-style:italic;font-size:1.2em;margin-top:.35em;font-weight:500}
.theme-seventies .r-story{margin-top:.95em;line-height:1.5}
.theme-seventies .r-story p+p{margin-top:.45em}
.theme-seventies .r-meta{margin-top:1.05em;background:${GOLD};border-radius:1.1em;padding:.5em .9em;gap:.3em 0}
.theme-seventies .r-meta div{padding:0 .9em;border-inline-start:.4mm solid rgba(58,35,22,.25)}
.theme-seventies .r-meta div:first-child{border:0;padding-inline-start:0}
.theme-seventies .r-meta dt{font-size:.62em;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.theme-seventies .r-meta dd{font-weight:800;font-size:1.12em;font-variation-settings:"SOFT" 100,"opsz" 30}
.theme-seventies .r-meta .fan{font-weight:400;font-style:italic;font-size:.8em}
.theme-seventies .r-scaled{font-weight:400;font-style:italic}
.theme-seventies .r-body{margin-top:1.15em;column-gap:calc(var(--pk)*6mm)}
.theme-seventies .r-ing{background:rgba(226,166,46,.2);border-radius:1.2em;padding:.85em 1em 1em}
.theme-seventies .r-h{font-family:${DISPLAY};font-weight:800;font-style:italic;font-variation-settings:"SOFT" 100,"opsz" 60;font-size:1.4em;line-height:1.1;color:${ORANGE};margin-bottom:.3em}
.theme-seventies .r-sec{font-size:.68em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:${AVOCADO};margin:.75em 0 .15em}
.theme-seventies .r-ing li{padding:.17em 0;line-height:1.3}
.theme-seventies .r-ing .qu{font-weight:800}
.theme-seventies .r-ing .nt{font-style:italic}
.theme-seventies .r-method{padding-top:.85em}
.theme-seventies .r-method li{display:grid;grid-template-columns:2em minmax(0,1fr);align-items:start;margin-bottom:.6em}
.theme-seventies .r-method .n{display:grid;place-items:center;width:1.45em;height:1.45em;border-radius:50%;background:${ORANGE};color:${PAPER};font-weight:800;font-size:.9em;line-height:1}
.theme-seventies .r-tips{margin-top:1em;border:.5mm dashed ${AVOCADO};border-radius:1.1em;padding:.7em 1em}
.theme-seventies .r-tips .r-h{font-size:1.1em;color:${AVOCADO}}
.theme-seventies .r-tips li+li{margin-top:.25em}
.theme-seventies .r-nutri{margin-top:.9em}
.theme-seventies .r-nutri .r-h{font-size:1em}
.theme-seventies .r-nutri dl{gap:.3em .5em}
.theme-seventies .r-nutri div{display:flex;gap:.35em;align-items:baseline;background:rgba(119,130,47,.14);padding:.15em .7em;border-radius:99em}
.theme-seventies .r-nutri dt{font-size:.8em}
.theme-seventies .r-nutri dd{font-weight:800}
.theme-seventies .r-foot{padding-top:1em;text-align:center}
.theme-seventies .r-source{font-style:italic;font-weight:500;font-size:1.02em}
.theme-seventies .r-note{font-size:.74em;margin-top:.3em;opacity:.8}
.theme-seventies .folio{display:flex;justify-content:center;align-items:center;gap:.8em;margin-top:.6em;font-size:.74em;letter-spacing:.14em;text-transform:uppercase;font-weight:700}
.theme-seventies .folio-n{display:grid;place-items:center;min-width:2.2em;height:2.2em;border-radius:50%;background:${ORANGE};color:${PAPER};letter-spacing:0;font-size:1.1em;order:-1}
.theme-seventies.cover .sheet{justify-content:flex-start;padding-top:calc(var(--pk)*30mm)}
.theme-seventies.cover .deco-b{height:52%;transform:none;background:radial-gradient(circle at 50% 100%,${PAPER} 0 19%,${GOLD} 19% 33%,${ORANGE} 33% 47%,${BROWN} 47% 61%,${AVOCADO} 61% 75%,transparent 75%)}
.theme-seventies .c-title{font-family:${DISPLAY};font-weight:900;font-variation-settings:"SOFT" 100,"WONK" 1,"opsz" 144;font-size:calc(var(--tk)*4.4em);line-height:.92;color:${ORANGE};text-shadow:.05em .05em 0 ${GOLD};text-wrap:balance}
.theme-seventies .c-sub{font-style:italic;font-size:1.4em;margin-top:.5em;font-weight:500}
.theme-seventies .c-rule{display:block;width:calc(var(--pk)*22mm);height:calc(var(--pk)*5mm);margin:1.2em auto;border-radius:99em;background:${STRIPES}}
.theme-seventies .c-by{display:inline-block;background:${AVOCADO};color:${PAPER};font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:.8em;padding:.45em 1.2em;border-radius:99em}
.theme-seventies .k-title{font-family:${DISPLAY};font-weight:900;font-style:italic;font-variation-settings:"SOFT" 100,"opsz" 144;font-size:calc(var(--tk)*2.6em);color:${ORANGE};text-shadow:.05em .05em 0 ${GOLD};margin-bottom:.6em}
.theme-seventies .k-intro{margin-bottom:1.2em;line-height:1.5;font-style:italic}
.theme-seventies .k-intro p+p{margin-top:.45em}
.theme-seventies .toc li{padding:.45em 0;font-size:1.08em}
.theme-seventies .toc-title{font-weight:700}
.theme-seventies .toc-cat{display:block;font-size:.6em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:${AVOCADO}}
.theme-seventies .toc-n{display:grid;place-items:center;min-width:1.9em;height:1.9em;border-radius:50%;background:${GOLD};font-weight:800;font-size:.9em}
.theme-seventies .notes-lines{margin-top:.4em;border-radius:1.2em;background:rgba(226,166,46,.16) repeating-linear-gradient(to bottom,transparent 0 calc(var(--k)*8mm - .3mm),rgba(58,35,22,.22) calc(var(--k)*8mm - .3mm) calc(var(--k)*8mm));background-clip:padding-box}
`,
};
