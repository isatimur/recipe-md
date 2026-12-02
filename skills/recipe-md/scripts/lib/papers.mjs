// Paper sizes in millimetres. `k` scales the type to the page, `tk` scales
// titles and `pk` scales margins. A recipe prints on one page, except the
// 4x6 card, which has a front and a back.

export const PAPERS = {
  '4x6': { w: 152.4, h: 101.6, k: 0.86, tk: 0.66, pk: 0.6, label: '4×6 in card', sides: 2 },
  a5: { w: 148, h: 210, k: 1, tk: 1, pk: 1, label: 'A5', sides: 1 },
  a4: { w: 210, h: 297, k: 1.34, tk: 1.3, pk: 1.3, label: 'A4', sides: 1 },
  letter: { w: 215.9, h: 279.4, k: 1.3, tk: 1.26, pk: 1.3, label: 'US Letter', sides: 1 },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a5';
/** A cookbook is a booklet: the card size is too small for a cover and contents. */
export const BOOK_PAPER_IDS = ['a5', 'a4', 'letter'];
