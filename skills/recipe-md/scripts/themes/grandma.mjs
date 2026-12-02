// Grandma: a handwritten index card. Ballpoint-blue handwriting that sits on
// the printed blue rules, a red header line and margin, a strip of tape and a
// faint coffee ring. Every line of text keeps the rule pitch (--rl).

const INK = '#22408c';
const RED = '#cf4848';
const RULE = '#a8c3e3';
const CARD = '#fffefb';
const HAND = '"Caveat","Aref Ruqaa","Yomogi","Bradley Hand","Segoe Print",cursive';
const TITLE = '"Homemade Apple","Aref Ruqaa","Yomogi","Bradley Hand",cursive';
const SQUIGGLE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 10' preserveAspectRatio='none'%3E%3Cpath d='M2 6 C 20 1, 30 9, 48 5 S 80 2, 96 6 S 112 7, 118 4' fill='none' stroke='%23cf4848' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E")`;

export default {
  id: 'grandma',
  label: "Grandmother's card",
  mood: 'Handwriting in blue ballpoint on a ruled index card, with tape and a coffee ring.',
  fonts: {
    latin: ['Caveat:wght@400..700', 'Homemade+Apple'],
    arabic: ['Aref+Ruqaa:wght@400;700'],
    cjk: ['Yomogi'],
  },
  css: `
.theme-grandma{--rl:calc(var(--k) * var(--scale, 1) * 9.4pt * 1.78);background:${CARD};color:${INK};font-family:${HAND}}
.theme-grandma .sheet{font-size:1.36em;padding:calc(var(--rl) * 2) calc(var(--pk)*11mm) calc(var(--pk)*8mm) calc(var(--pk)*16mm);
  background-image:repeating-linear-gradient(to bottom,transparent 0 calc(var(--rl) - .3mm),${RULE} calc(var(--rl) - .3mm) var(--rl))}
.theme-grandma[dir=rtl] .sheet{padding-left:calc(var(--pk)*11mm);padding-right:calc(var(--pk)*16mm)}
.theme-grandma .sheet *{line-height:var(--rl)}
.theme-grandma .deco-a{display:block;position:absolute;top:calc(var(--pk)*1.4mm);left:50%;width:calc(var(--pk)*34mm);height:calc(var(--pk)*9.5mm);transform:translateX(-50%) rotate(-2.4deg);
  background:linear-gradient(100deg,rgba(236,226,196,.86),rgba(226,214,178,.8));box-shadow:0 .3mm .8mm rgba(0,0,0,.08);
  clip-path:polygon(0 8%,4% 0,8% 9%,12% 0,100% 0,96% 12%,100% 24%,96% 38%,100% 52%,96% 66%,100% 80%,96% 92%,100% 100%,0 100%,4% 86%,0 72%,4% 58%,0 44%,4% 30%,0 18%)}
.theme-grandma .deco-b{display:block;position:absolute;top:0;bottom:0;inset-inline-start:calc(var(--pk)*12mm);width:.35mm;background:${RED};opacity:.55}
.theme-grandma .r-seal{display:block;position:absolute;width:calc(var(--pk)*34mm);height:calc(var(--pk)*34mm);bottom:calc(var(--pk)*4mm);inset-inline-end:calc(var(--pk)*5mm);font-size:0;pointer-events:none;
  background:radial-gradient(circle calc(var(--pk)*16mm) at 50% 50%,transparent 86%,rgba(140,92,45,.15) 89%,rgba(140,92,45,.06) 93%,rgba(140,92,45,.13) 96.5%,transparent 99%),
    radial-gradient(circle calc(var(--pk)*14mm) at 55% 45%,transparent 90%,rgba(140,92,45,.07) 94%,transparent 98%)}
.theme-grandma.side-back .r-seal,.theme-grandma.contents .r-seal,.theme-grandma.notes .r-seal{display:none}
.theme-grandma .r-head{background:${CARD};margin:calc(var(--rl) * -2) calc(var(--pk)*-11mm) 0 calc(var(--pk)*-16mm);padding:calc(var(--rl) * 2) calc(var(--pk)*11mm) 0 calc(var(--pk)*16mm);box-shadow:0 .45mm 0 ${RED}}
.theme-grandma[dir=rtl] .r-head{margin-left:calc(var(--pk)*-11mm);margin-right:calc(var(--pk)*-16mm);padding-left:calc(var(--pk)*11mm);padding-right:calc(var(--pk)*16mm)}
.theme-grandma .r-cat{color:${RED};font-weight:600;font-size:.95em}
.theme-grandma .r-title{font-family:${TITLE};font-weight:400;font-size:calc(var(--tk)*1.5em);line-height:calc(var(--rl) * 2);transform:rotate(-1.2deg);transform-origin:0 50%}
.theme-grandma .r-head-small .r-title{line-height:var(--rl)}
.theme-grandma .r-sub{font-weight:600;font-size:1.05em}
.theme-grandma .r-story{font-size:.98em}
.theme-grandma .r-meta{gap:0 1.1em}
.theme-grandma .r-meta div{flex-direction:row;gap:.3em;align-items:baseline}
.theme-grandma .r-meta dt{color:${RED};font-weight:600}
.theme-grandma .r-meta dt::after{content:":"}
.theme-grandma .r-meta dd{font-weight:700}
.theme-grandma .r-scaled{display:inline;font-size:.8em;margin-inline-start:.3em}
.theme-grandma .r-body{margin-top:var(--rl);column-gap:calc(var(--pk)*7mm)}
.theme-grandma .r-h{font-weight:700;font-size:1.2em;color:${RED};text-decoration:underline;text-decoration-thickness:.06em;text-underline-offset:.12em}
.theme-grandma .r-sec{font-weight:700;font-size:1em;text-decoration:underline dotted;text-underline-offset:.15em}
.theme-grandma .r-ing li{position:relative;padding-inline-start:.9em}
.theme-grandma .r-ing li::before{content:"–";position:absolute;inset-inline-start:0}
.theme-grandma .r-ing .qu{font-weight:700}
.theme-grandma .r-method li{display:grid;grid-template-columns:1.35em minmax(0,1fr)}
.theme-grandma .r-method .n{font-weight:700;color:${RED}}
.theme-grandma .r-method .n::after{content:"."}
.theme-grandma .r-tips{margin-top:var(--rl)}
.theme-grandma .r-tips .r-h{display:inline}
.theme-grandma .r-tips ul{display:inline}
.theme-grandma .r-tips li{display:inline;margin-inline-start:.4em}
.theme-grandma .r-tips li+li::before{content:"♥ ";color:${RED};font-size:.8em}
.theme-grandma .r-nutri{margin-top:var(--rl)}
.theme-grandma .r-nutri .r-h{font-size:1em}
.theme-grandma .r-nutri dl{gap:0 1em}
.theme-grandma .r-nutri div{display:flex;gap:.3em}
.theme-grandma .r-nutri dt::after{content:":"}
.theme-grandma .r-foot{margin-top:var(--rl)}
.theme-grandma .r-source{font-weight:600;text-align:end;transform:rotate(-1deg)}
.theme-grandma .r-source::before{content:"~ "}
.theme-grandma .r-note{font-size:.8em;opacity:.8}
.theme-grandma .folio{display:flex;justify-content:space-between;font-size:.9em}
.theme-grandma .folio-n{font-weight:700;color:${RED}}
.theme-grandma .folio-row{margin-top:auto}
.theme-grandma.cover .sheet{background:none;padding:calc(var(--pk)*16mm)}
.theme-grandma.cover .deco-b{opacity:.35}
.theme-grandma .c-title{font-family:${TITLE};font-weight:400;font-size:calc(var(--tk)*2.6em);line-height:1.5 !important;transform:rotate(-2deg)}
.theme-grandma .c-sub{font-size:1.3em;font-weight:600;margin-top:.6em}
.theme-grandma .c-rule{display:block;width:70%;height:calc(var(--pk)*4mm);margin:1em auto;background:${SQUIGGLE} center/100% 100% no-repeat}
.theme-grandma .c-by{font-size:1.25em;font-weight:700;color:${RED}}
.theme-grandma .k-title{font-family:${TITLE};font-weight:400;font-size:calc(var(--tk)*1.3em);line-height:calc(var(--rl) * 2) !important;color:${INK}}
.theme-grandma .k-intro{font-size:.98em}
.theme-grandma .toc li{gap:.4em}
.theme-grandma .toc-title{font-weight:700}
.theme-grandma .toc-cat{color:${RED};margin-inline-start:.5em;font-size:.9em}
.theme-grandma .toc-dots{transform:translateY(-.45em)}
.theme-grandma .toc-n{font-weight:700}
`,
};
