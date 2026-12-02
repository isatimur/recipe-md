// Farmhouse: a letterpress recipe sheet. Wood-type slab title, Caslon text,
// blue-black ink and ochre on speckled stock, a double-rule frame.
// Sizes scale with --k (type), --tk (titles) and --pk (margins).

const INK = '#1e2733';
const OCHRE = '#a9761f';
const STOCK = '#f2eee5';
const FAINT = 'rgba(30,39,51,.38)';

export default {
  id: 'farmhouse',
  label: 'Farmhouse letterpress',
  mood: 'Wood-type slab title, Caslon text, blue-black and ochre ink on speckled stock.',
  fonts: {
    latin: ['Alfa+Slab+One', 'Libre+Caslon+Text:ital,wght@0,400;0,700;1,400'],
    arabic: ['Amiri:wght@400;700'],
    cjk: ['Noto+Serif+JP:wght@400;700'],
  },
  css: `
.theme-farmhouse{background-color:${STOCK};color:${INK};font-family:"Libre Caslon Text","Amiri","Noto Serif JP",Georgia,serif;line-height:1.42;
  background-image:radial-gradient(rgba(30,39,51,.07) .18mm,transparent .26mm),radial-gradient(rgba(169,118,31,.08) .22mm,transparent .3mm);
  background-size:3.3mm 4.1mm,5.7mm 3.9mm;background-position:0 0,1.7mm 2.3mm}
.theme-farmhouse .sheet{padding:calc(var(--pk)*13mm) calc(var(--pk)*13mm) calc(var(--pk)*10mm)}
.theme-farmhouse .deco-a{display:block;position:absolute;inset:calc(var(--pk)*5mm);border:calc(var(--pk)*.7mm) solid ${INK};box-shadow:inset 0 0 0 calc(var(--pk)*.9mm) ${STOCK},inset 0 0 0 calc(var(--pk)*1.15mm) ${INK};pointer-events:none}
.theme-farmhouse .r-head{text-align:center}
.theme-farmhouse .r-cat{display:flex;align-items:center;justify-content:center;gap:.8em;font-size:.74em;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:${OCHRE}}
.theme-farmhouse .r-cat::before,.theme-farmhouse .r-cat::after{content:"";flex:0 1 3.2em;height:.12em;background:currentColor}
.theme-farmhouse .r-title{font-family:"Alfa Slab One","Amiri","Noto Serif JP",Rockwell,serif;font-weight:400;font-size:calc(var(--tk)*2.75em);line-height:1.02;letter-spacing:.015em;text-transform:uppercase;margin:.28em 0 .12em;text-wrap:balance;text-shadow:0 0 .6px rgba(30,39,51,.4)}
.theme-farmhouse .r-sub{font-style:italic;font-size:1.12em}
.theme-farmhouse .r-head::after{content:"";display:block;height:calc(var(--pk)*1.5mm);margin-top:.85em;background:linear-gradient(${INK},${INK}) top/100% 55% no-repeat,linear-gradient(${INK},${INK}) bottom/100% 18% no-repeat}
.theme-farmhouse .r-head-small{text-align:start}
.theme-farmhouse .r-head-small .r-title{margin-top:0}
.theme-farmhouse .r-head-small::after{height:calc(var(--pk)*1.1mm);margin-top:.5em}
.theme-farmhouse .r-story{margin:.95em auto 0;max-width:36em;text-align:center;font-style:italic;font-size:.98em}
.theme-farmhouse .r-story p+p{margin-top:.5em}
.theme-farmhouse .r-meta{justify-content:center;margin-top:.95em;row-gap:.5em}
.theme-farmhouse .r-meta div{align-items:center;padding:0 1.05em;text-align:center}
.theme-farmhouse .r-meta div+div{border-inline-start:.25mm solid ${FAINT}}
.theme-farmhouse .r-meta dt{font-size:.66em;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${OCHRE}}
.theme-farmhouse .r-meta dd{font-weight:700;font-size:1.02em}
.theme-farmhouse .r-meta .fan{font-weight:400;font-style:italic}
.theme-farmhouse .r-body{margin-top:1.35em;column-gap:calc(var(--pk)*8mm)}
.theme-farmhouse .r-h{font-family:"Alfa Slab One","Amiri",Rockwell,serif;font-weight:400;font-size:1em;letter-spacing:.14em;text-transform:uppercase;color:${OCHRE};padding-bottom:.3em;margin-bottom:.45em;border-bottom:.35mm solid ${INK}}
.theme-farmhouse .r-sec{font-style:italic;font-weight:400;font-size:1em;margin:.7em 0 .15em}
.theme-farmhouse .r-ing li{padding:.24em 0;border-bottom:.2mm dotted ${FAINT};line-height:1.3}
.theme-farmhouse .r-ing .qu{font-weight:700}
.theme-farmhouse .r-ing .nt{font-style:italic}
.theme-farmhouse .r-method li{display:grid;grid-template-columns:1.75em minmax(0,1fr);margin-bottom:.55em}
.theme-farmhouse .r-method .n{font-family:"Alfa Slab One",Rockwell,serif;color:${OCHRE};font-size:1.2em;line-height:1.1}
.theme-farmhouse .r-tips{margin-top:1.1em;padding:.7em 1em .75em;border:.3mm solid ${INK};box-shadow:inset 0 0 0 .6mm ${STOCK},inset 0 0 0 .8mm ${INK}}
.theme-farmhouse .r-tips .r-h{border:0;margin-bottom:.2em;padding:0}
.theme-farmhouse .r-tips li{position:relative;padding-inline-start:1.1em;font-size:.95em}
.theme-farmhouse .r-tips li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.4em;height:.4em;background:${OCHRE};transform:rotate(45deg)}
.theme-farmhouse .r-nutri{margin-top:1em}
.theme-farmhouse .r-nutri .r-h{font-size:.82em}
.theme-farmhouse .r-nutri dl{gap:.2em 1.4em}
.theme-farmhouse .r-nutri div{display:flex;gap:.4em;align-items:baseline}
.theme-farmhouse .r-nutri dt{font-size:.8em;letter-spacing:.12em;text-transform:uppercase}
.theme-farmhouse .r-nutri dd{font-weight:700}
.theme-farmhouse .r-foot{padding-top:1.1em;text-align:center}
.theme-farmhouse .r-source{font-style:italic;font-size:1em}
.theme-farmhouse .r-source::before{content:"";display:block;width:.55em;height:.55em;margin:0 auto .55em;background:${OCHRE};transform:rotate(45deg)}
.theme-farmhouse .r-note{font-size:.74em;margin-top:.35em;opacity:.8}
.theme-farmhouse .folio{display:flex;justify-content:space-between;gap:1em;margin-top:.7em;padding-top:.45em;border-top:.25mm solid ${INK};font-size:.7em;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.theme-farmhouse .folio-n{font-family:"Alfa Slab One",Rockwell,serif;font-weight:400;letter-spacing:0;font-size:1.3em;color:${OCHRE}}
.theme-farmhouse.cover .deco-b{display:block;width:calc(var(--pk)*14mm);height:calc(var(--pk)*14mm);margin-bottom:calc(var(--pk)*10mm);background:${OCHRE};transform:rotate(45deg);box-shadow:0 0 0 calc(var(--pk)*1.6mm) ${STOCK},0 0 0 calc(var(--pk)*2mm) ${INK}}
.theme-farmhouse .c-block{max-width:88%}
.theme-farmhouse .c-title{font-family:"Alfa Slab One","Amiri",Rockwell,serif;font-weight:400;font-size:calc(var(--tk)*4em);line-height:1;text-transform:uppercase;letter-spacing:.02em;text-wrap:balance}
.theme-farmhouse .c-sub{font-style:italic;font-size:1.35em;margin-top:.6em}
.theme-farmhouse .c-rule{display:block;height:calc(var(--pk)*1.6mm);width:60%;margin:1.6em auto;background:linear-gradient(${INK},${INK}) top/100% 55% no-repeat,linear-gradient(${INK},${INK}) bottom/100% 18% no-repeat}
.theme-farmhouse .c-by{font-size:.86em;font-weight:700;letter-spacing:.26em;text-transform:uppercase;color:${OCHRE}}
.theme-farmhouse .k-title{font-family:"Alfa Slab One","Amiri",Rockwell,serif;font-weight:400;font-size:calc(var(--tk)*2.2em);text-transform:uppercase;letter-spacing:.06em;text-align:center;padding-bottom:.35em;margin-bottom:.8em;border-bottom:.35mm solid ${INK}}
.theme-farmhouse .k-intro{font-style:italic;text-align:center;margin:0 auto 1.4em;max-width:34em}
.theme-farmhouse .k-intro p+p{margin-top:.5em}
.theme-farmhouse .toc li{padding:.42em 0;font-size:1.05em}
.theme-farmhouse .toc-cat{display:block;font-size:.66em;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${OCHRE}}
.theme-farmhouse .toc-n{font-family:"Alfa Slab One",Rockwell,serif;color:${OCHRE}}
.theme-farmhouse .notes-lines{background:repeating-linear-gradient(to bottom,transparent 0 calc(var(--k)*8mm - .25mm),${FAINT} calc(var(--k)*8mm - .25mm) calc(var(--k)*8mm))}
`,
};
