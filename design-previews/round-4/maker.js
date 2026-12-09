/*
  The Maker: one hand-drawn human character, drawn as thin-stroke SVG.
  Every pose shares the same head, the same line weight and the same bag,
  so the poses read as one person. Paths are written by hand (no library).
  Lines use pathLength=1 so the whole figure can draw itself in.
*/
const INK = '#222321', IVORY = '#F5F2EB', TERRA = '#C87952', SAND = '#DDD7CA', SAGE = '#A7A99D';

const L = (d, extra = '') => `<path class="ln" pathLength="1" d="${d}" ${extra}/>`;
const F = (d, fill, extra = '') => `<path class="fl" d="${d}" fill="${fill}" ${extra}/>`;

/* Head at origin (0,0) = centre of face. Looks slightly to the right (3/4 view). */
function head() {
  return `<g class="head">
    ${F('M-22 -2 C-23 -20 -10 -29 2 -28 C16 -27 24 -15 23 1 C22 17 12 26 0 26 C-13 26 -21 15 -22 -2Z', IVORY)}
    ${L('M-22 -2 C-23 -20 -10 -29 2 -28 C16 -27 24 -15 23 1 C22 17 12 26 0 26 C-13 26 -21 15 -22 -2Z')}
    ${F('M-24 -2 C-29 -22 -14 -38 4 -37 C20 -36 30 -24 27 -6 C24 -14 19 -18 12 -18 C4 -18 -2 -21 -6 -26 C-10 -16 -16 -9 -24 -2Z', INK)}
    ${F('M-17 12 C-12 24 -4 28 3 28 C12 28 19 22 22 10 C17 16 11 18 4 18 C-4 18 -11 16 -17 12Z', INK)}
    ${L('M-22 2 C-27 0 -28 8 -22 11')}
    <g class="eyes">${L('M-3 -1 L-3 4')}${L('M11 -1 L11 4')}</g>
    ${L('M5 4 C8 8 7 11 3 11')}
  </g>`;
}

/* Satchel with creative tools; origin = bag's top-left corner */
function bag() {
  return `<g class="bag">
    ${L('M10 2 L8 -20')}${L('M11 -20 L8 -24 L6 -20')}
    ${F('M20 3 L23 -22 L29 -21 L27 4Z', SAND)}${L('M20 3 L23 -22 L29 -21 L27 4')}
    ${L('M24 -16 L27 -16')}${L('M24 -11 L26 -11')}${L('M23 -6 L26 -6')}
    ${F('M0 0 C10 -3 28 -3 38 0 L40 26 C28 29 10 29 -1 26Z', TERRA)}
    ${L('M0 0 C10 -3 28 -3 38 0 L40 26 C28 29 10 29 -1 26Z')}
    ${L('M0 1 C8 10 30 10 38 1')}
    ${L('M18 8 L19 12')}
  </g>`;
}

/* Shirt/torso shared shape, origin = base of neck */
function torso() {
  const d = 'M-30 14 C-26 4 -14 1 -8 1 L8 1 C16 1 28 5 32 15 L35 80 C20 86 -18 86 -33 80Z';
  return `${F(d, IVORY)}${L(d)}${L('M-7 1 L0 12 L7 1')}${L('M-7 -8 L-7 2')}${L('M7 -8 L7 2')}${L('M-2 40 L-2 41')}${L('M-2 58 L-2 59')}`;
}
/* small mitten hand */
const hand = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${F('M-5 -4 C-1 -7 6 -5 6 1 C6 6 0 8 -4 6 C-7 4 -7 -1 -5 -4Z', IVORY)}${L('M-5 -4 C-1 -7 6 -5 6 1 C6 6 0 8 -4 6 C-7 4 -7 -1 -5 -4Z')}${L('M1 -5 C3 -9 7 -9 7 -6')}</g>`;
const shoe = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)">${F('M-4 -4 C2 -6 12 -4 14 1 C12 4 -2 4 -6 2 C-7 0 -6 -3 -4 -4Z', INK)}</g>`;
const smallBag = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.72)">${bag()}</g>`;

const POSES = {
  /* Hero: sitting on a crate, chin on hand, pencil ready: thinking before making */
  sit: () => `
    <g class="crate">${F('M44 222 L130 222 L130 282 L44 282Z', SAND)}${L('M44 222 L130 222 L130 282 L44 282Z')}${L('M44 242 L130 242')}${L('M44 262 L130 262')}${L('M130 222 L140 215 L140 275 L130 282')}${L('M44 222 L54 215 L140 215')}</g>
    ${smallBag(8, 262, -4)}
    <g class="body" transform="translate(84 136)">
      ${torso()}
      ${F('M-30 78 C-10 84 30 86 58 80 C64 80 66 84 64 88 C40 94 -10 92 -32 84Z', IVORY)}
      ${L('M-4 82 C14 84 36 84 54 82 C60 82 62 86 62 92 L64 138')}
      ${L('M14 78 C30 77 48 75 66 76 C72 77 74 81 74 87 L78 134')}
      ${shoe(64, 141)}${shoe(78, 137)}
      ${L('M-28 16 C-36 36 -38 58 -38 76')}${hand(-38, 80, 80)}
      ${L('M30 16 C40 34 48 56 52 72 C44 54 28 28 14 0')}${hand(12, -4, -50)}
      ${L('M10 -6 L4 -26', 'stroke-width="2.4"')}${L('M4 -26 L3 -30')}
    </g>
    <g transform="translate(86 100) rotate(-6)">${head()}</g>`,

  /* About: bending over a few abstract shapes with a magnifying glass */
  look: () => `
    <g class="shapes">
      <circle class="ln" pathLength="1" cx="150" cy="264" r="13" fill="${SAND}"/>
      ${F('M168 277 L192 277 L180 254Z', TERRA)}${L('M168 277 L192 277 L180 254Z')}
      ${L('M120 277 L140 277 L140 257 L120 257Z', `fill="${IVORY}"`)}
      ${L('M30 278 L210 278')}
    </g>
    ${smallBag(18, 250, 6)}
    <g class="body" transform="translate(80 142) rotate(10)">
      ${L('M-14 82 C-16 104 -18 120 -22 132')}${L('M10 82 C14 104 18 118 22 130')}
      ${torso()}
      ${L('M-28 16 C-40 34 -40 56 -32 70')}${hand(-32, 74, 20)}
      ${L('M30 16 C44 28 56 44 60 60')}${hand(62, 64, -30)}
      ${L('M66 68 L74 80', 'stroke-width="3"')}
      <circle class="ln" pathLength="1" cx="82" cy="92" r="14" fill="rgba(245,242,235,.55)"/>
      ${L('M76 86 C78 83 82 82 85 83')}
    </g>
    ${shoe(46, 278, -1)}${shoe(100, 276)}
    <g transform="translate(92 104) rotate(16)">${head()}</g>`,

  /* Contact: standing, holding up a small envelope */
  mail: () => `
    ${smallBag(124, 252, 0)}
    <g class="body" transform="translate(92 140)">
      ${L('M-12 82 C-12 104 -14 122 -16 134')}${L('M12 82 C13 104 15 122 16 134')}
      ${torso()}
      ${L('M-28 16 C-38 34 -38 56 -32 70')}${hand(-31, 74, 10)}
      ${L('M30 14 C44 6 54 -6 60 -20')}${hand(61, -24, -60)}
      <g class="env" transform="translate(44 -64)">
        ${F('M0 0 L46 0 L46 32 L0 32Z', IVORY)}${L('M0 0 L46 0 L46 32 L0 32Z')}
        <g class="flap">${F('M0 0 L23 18 L46 0Z', SAND)}${L('M0 0 L23 18 L46 0')}</g>
        ${L('M0 32 L18 16')}${L('M46 32 L28 16')}
      </g>
    </g>
    ${shoe(68, 276, -1)}${shoe(104, 276)}
    <g transform="translate(94 104) rotate(-6)">${head()}</g>`,
};

function maker(pose, cls = '') {
  return `<svg class="maker ${cls}" viewBox="0 0 220 300" role="img" aria-label="The Maker, a small hand-drawn character">
    <g fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${POSES[pose]()}</g></svg>`;
}
