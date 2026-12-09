/*
  The Maker: one hand-drawn human character in thin-stroke SVG.
  Each pose is a small skeleton (shoulder, elbow, wrist, hip, knee, ankle).
  Limbs, sleeves and trousers are drawn as tapered, outlined shapes along
  that skeleton, so every pose keeps the same proportions and line weight.
  Lines use pathLength=1 so the whole figure can draw itself in.
*/
export const INK = '#222321', IVORY = '#F5F2EB', TERRA = '#C87952', SAND = '#DDD7CA', SAGE = '#A7A99D';
const r1 = n => Math.round(n * 10) / 10;

const L = (d, extra = '') => `<path class="ln" pathLength="1" d="${d}" ${extra}/>`;
const F = (d, fill, extra = '') => `<path class="fl" d="${d}" fill="${fill}" ${extra}/>`;
const FL = (d, fill) => F(d, fill) + L(d);

/* A tapered tube through points [x, y, width]: smooth sides, rounded ends. */
function tube(pts, cap = .62) {
  const n = pts.length, Lp = [], Rp = [], T = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    T.push([tx, ty]);
    const w = pts[i][2] / 2;
    Lp.push([pts[i][0] - ty * w, pts[i][1] + tx * w]);
    Rp.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  const curve = (P) => {
    let s = '';
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      s += ` C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return s;
  };
  const e = n - 1, we = pts[e][2] * cap, ws = pts[0][2] * cap, R = [...Rp].reverse();
  return `M${r1(Lp[0][0])} ${r1(Lp[0][1])}` + curve(Lp)
    + ` C${r1(Lp[e][0] + T[e][0] * we)} ${r1(Lp[e][1] + T[e][1] * we)} ${r1(Rp[e][0] + T[e][0] * we)} ${r1(Rp[e][1] + T[e][1] * we)} ${r1(Rp[e][0])} ${r1(Rp[e][1])}`
    + curve(R)
    + ` C${r1(Rp[0][0] - T[0][0] * ws)} ${r1(Rp[0][1] - T[0][1] * ws)} ${r1(Lp[0][0] - T[0][0] * ws)} ${r1(Lp[0][1] - T[0][1] * ws)} ${r1(Lp[0][0])} ${r1(Lp[0][1])}Z`;
}

/* ---------- parts ---------- */

/* Head, centred on the face, looking a little to the right (3/4 view). */
function head(look = 0) {
  const face = 'M-19 -4 C-20 -19 -9 -26 2 -26 C15 -26 21 -15 21 -3 C21 6 19 12 16 16 C12 22 6 25 0 25 C-10 25 -18 15 -19 -4Z';
  return `<g class="head">
    ${FL(face, IVORY)}
    ${FL('M-21 -3 C-25 -24 -10 -35 5 -34 C19 -33 27 -22 23 -7 C21 -13 16 -17 10 -17 C4 -17 -1 -19 -4 -23 C-8 -15 -13 -9 -21 -3Z', INK)}
    ${FL('M-15 12 C-11 21 -5 25 1 25 C9 25 15 20 18 12 C14 16 9 17 4 17 C-2 17 -8 16 -15 12Z', INK)}
    ${FL('M-19 1 C-24 -1 -25 7 -19 9', IVORY)}
    ${L('M-1 -8 C1 -9 4 -9 6 -8')}${L('M11 -8 C13 -9 15 -9 17 -8')}
    <g class="eyes">${L(`M${3 + look} -3 L${3 + look} 1`)}${L(`M${14 + look} -3 L${14 + look} 1`)}</g>
    ${L('M10 2 C13 6 12 9 8 9')}
  </g>`;
}

const hand = (x, y) => FL(`M${x - 5} ${y - 1} C${x - 5} ${y - 6} ${x + 4} ${y - 7} ${x + 5} ${y - 1} C${x + 6} ${y + 5} ${x - 4} ${y + 6} ${x - 5} ${y - 1}Z`, IVORY);
/* Shoe: heel at (x, y), pointing at angle a (degrees, 0 = toes right). */
const shoe = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${FL('M-6 -5 C-2 -8 8 -6 15 -2 C19 0 19 4 15 5 L-5 5 C-8 4 -8 -3 -6 -5Z', INK)}</g>`;

/* Arm: skin forearm with a rolled ivory sleeve on the upper arm. */
function arm(sh, el, wr, withHand = true) {
  const sx = el[0] + (wr[0] - el[0]) * .1, sy = el[1] + (wr[1] - el[1]) * .1;
  return FL(tube([[sx, sy, 9], [wr[0], wr[1], 7.5]]), IVORY)
    + FL(tube([[sh[0], sh[1], 13], [el[0], el[1], 11.5]], .5), IVORY)
    + (withHand ? hand(wr[0], wr[1]) : '');
}
/* Leg: sage trousers from hip to ankle, with a shoe. */
function leg(...a) {
  const footAngle = typeof a[a.length - 1] === 'number' ? a.pop() : 0, an = a[a.length - 1], kn = a[a.length - 2];
  const pts = a.slice(0, -2).map(p => [p[0], p[1], 19]);
  return shoe(an[0] - 3, an[1] + 2, footAngle) + FL(tube([...pts, [kn[0], kn[1], 15], [an[0], an[1], 12.5]]), SAGE);
}
/* Shirt: neck to hips, slight taper, with a collar and two buttons. */
function torso(nk, hp) {
  const mx = (nk[0] + hp[0]) / 2 + 1, my = (nk[1] + hp[1]) / 2;
  return FL(tube([[nk[0], nk[1] + 4, 32], [mx, my, 34], [hp[0], hp[1], 33]], .35), IVORY)
    + FL(`M${nk[0] - 6} ${nk[1] - 8} L${nk[0] - 6} ${nk[1] + 1} L${nk[0] + 6} ${nk[1] + 1} L${nk[0] + 6} ${nk[1] - 8}Z`, IVORY)
    + L(`M${nk[0] - 8} ${nk[1] + 1} L${nk[0]} ${nk[1] + 9} L${nk[0] + 8} ${nk[1] + 1}`)
    + L(`M${mx + 1} ${my - 4} L${mx + 1} ${my - 3.6}`) + L(`M${mx + 1.6} ${my + 9} L${mx + 1.6} ${my + 9.4}`);
}
/* Satchel with a pencil and ruler poking out. */
function bag(x, y, r = 0, s = 1) {
  return `<g class="bag" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    ${FL('M25 2 L27 -18 L32 -17 L31 3Z', SAND)}${L('M27.5 -13 L30 -13')}${L('M27 -8 L29.5 -8')}
    ${FL('M9 2 L7 -18 L10 -23 L12 -18 L13 2Z', IVORY)}
    ${FL('M0 0 C10 -3 28 -3 38 0 L39 25 C27 28 11 28 -1 25Z', TERRA)}
    ${L('M0 1 C9 10 29 10 38 1')}${L('M18.5 8 L19 12')}
  </g>`;
}
const marks = (pts) => pts.map(([x1, y1, x2, y2]) => L(`M${x1} ${y1} L${x2} ${y2}`, 'class="mk"')).join('');

/* ---------- poses ---------- */
const HEAD = (x, y, r, look = 1) => `<g transform="translate(${x} ${y}) rotate(${r})">${head(look)}</g>`;
const ground = (a = 30, b = 190) => L(`M${a} 274 L${b} 274`);
const block = (x, y, w, h, fill, glyph = '') => `<g>${FL(`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h}Z`, fill)}${glyph}</g>`;

export const POSES = {
  /* Hero: perched on a crate, one leg kicked forward, sketchbook on his knee. */
  sit: () => `
    <g class="crate">${FL('M38 212 L128 212 L128 278 L38 278Z', SAND)}${L('M128 212 L140 204 L140 270 L128 278')}${L('M38 212 L50 204 L140 204')}${L('M46 236 L120 236')}${L('M46 256 L120 256')}</g>
    ${bag(146, 252, 3, .8)}
    ${arm([89, 152], [74, 178], [66, 203])}
    ${leg([96, 204], [124, 207], [122, 252], 8)}
    ${torso([100, 140], [93, 204])}
    ${leg([84, 207], [100, 206], [138, 198], [170, 228], -24)}
    <g transform="translate(126 182) rotate(-14)">${FL('M0 0 L34 0 L34 22 L0 22Z', TERRA)}${FL('M2 -2 L32 -2 L32 0 L2 0Z', IVORY)}${L('M17 2 L17 20', `stroke="${IVORY}"`)}</g>
    ${arm([111, 154], [120, 182], [144, 176])}
    ${L('M143 172 L158 158', 'stroke-width="2.6"')}${L('M158 158 L161 155')}
    ${HEAD(108, 112, 6)}`,

  /* About: peering through a magnifying glass, other hand behind his back. */
  look: () => `
    ${ground(40, 190)}
    ${bag(30, 250, -4, .8)}
    ${arm([100, 137], [88, 160], [94, 184])}
    ${leg([96, 190], [90, 230], [86, 266], 0)}
    ${leg([104, 190], [114, 230], [120, 266], 0)}
    ${torso([110, 125], [100, 188])}
    ${arm([121, 138], [136, 158], [146, 132])}
    ${HEAD(116, 95, 8, 2)}
    <g>
      ${L('M146 128 L140 112', 'stroke-width="4"')}
      <circle class="fl" cx="137" cy="94" r="16" fill="rgba(245,242,235,.7)"/>
      <circle class="ln" pathLength="1" cx="137" cy="94" r="16" stroke-width="2.6"/>
      ${F('M131 87 C131 83 137 83 137 87 L137 96 C137 100 131 100 131 96Z', INK)}
      ${L('M127 86 C128 82 132 80 135 80', 'stroke-width="1.4"')}
    </g>
    ${marks([[166, 80, 174, 76], [168, 94, 177, 94], [166, 108, 174, 112]])}`,

  /* Toolkit: placing one more block on a small stack. */
  sort: () => `
    ${ground(20, 200)}
    ${block(136, 248, 40, 26, SAND, L('M148 256 L164 256') + L('M148 263 L158 263'))}
    ${block(142, 224, 30, 24, TERRA, `<circle class="ln" pathLength="1" cx="157" cy="236" r="6" stroke="${IVORY}"/>`)}
    ${block(138, 202, 36, 22, IVORY, L('M150 207 L146 213 L150 219') + L('M162 207 L166 213 L162 219'))}
    ${block(14, 252, 28, 22, SAGE)}${block(44, 258, 20, 16, SAND)}
    ${arm([96, 137], [100, 166], [118, 184])}
    ${leg([94, 190], [88, 230], [80, 266], 0)}
    ${leg([102, 190], [110, 230], [114, 266], 0)}
    ${torso([104, 125], [98, 188])}
    <g>${block(146, 168, 28, 24, SAND, L('M160 174 L153 186 L167 186Z'))}</g>
    ${marks([[150, 198, 150, 198], [160, 198, 160, 198], [170, 198, 170, 198]])}
    ${arm([115, 138], [130, 164], [148, 176])}
    ${HEAD(110, 95, 10, 2)}`,

  /* Work: studying a small screen held in both hands. */
  screen: () => `
    ${ground(30, 190)}
    ${bag(150, 250, 4, .8)}
    ${arm([98, 137], [96, 168], [122, 178], false)}
    ${leg([96, 190], [92, 230], [88, 266], 0)}
    ${leg([104, 190], [112, 230], [118, 266], 0)}
    ${torso([106, 125], [100, 188])}
    <g transform="translate(118 150) rotate(-10)">
      ${FL('M0 0 L46 0 L46 32 L0 32Z', SAND)}
      ${F('M4 4 L42 4 L42 28 L4 28Z', IVORY)}
      ${L(`M8 22 L16 16 L23 19 L31 10 L38 13`, `stroke="${TERRA}" stroke-width="2"`)}
      ${L('M8 25 L38 25', `stroke="${SAND}"`)}
    </g>
    ${hand(122, 178)}
    ${arm([117, 138], [130, 168], [158, 166])}
    ${HEAD(112, 97, 16, 2)}`,

  /* Journey: walking on, bag across his body. */
  walk: () => `
    ${ground(20, 200)}
    ${arm([96, 136], [106, 162], [120, 184])}
    ${leg([96, 190], [84, 228], [70, 264], -14)}
    ${leg([104, 190], [122, 226], [134, 264], 0)}
    ${bag(58, 182, -10, .62)}
    ${torso([104, 124], [100, 188])}
    ${L('M116 130 C108 150 96 168 86 184', 'stroke-width="2.4"')}
    ${arm([115, 137], [108, 166], [96, 188])}
    ${HEAD(110, 94, -2)}
    ${marks([[50, 140, 38, 140], [54, 156, 40, 156], [50, 172, 40, 172]])}`,

  /* Recognition: holding up a framed photo, checking it is straight. */
  frame: () => `
    ${ground(30, 190)}
    ${bag(26, 250, -3, .8)}
    ${arm([98, 136], [116, 120], [136, 112], false)}
    ${leg([96, 190], [92, 230], [88, 266], 0)}
    ${leg([104, 190], [112, 230], [118, 266], 0)}
    ${torso([104, 124], [100, 188])}
    ${arm([115, 138], [142, 152], [158, 134], false)}
    ${HEAD(106, 96, -6, 2)}
    <g transform="translate(132 88) rotate(-5)">
      ${FL('M0 0 L50 0 L50 40 L0 40Z', TERRA)}
      ${FL('M6 6 L44 6 L44 34 L6 34Z', IVORY)}
      ${FL('M8 32 L20 18 L28 26 L34 20 L42 32Z', SAGE)}
      <circle class="fl" cx="34" cy="13" r="3.5" fill="${TERRA}"/>
    </g>
    ${hand(136, 112)}${hand(158, 132)}
    ${L('M157 78 C162 74 168 74 172 78', 'class="mk"')}`,

  /* Contact: mid-stride, holding an envelope out in front. */
  mail: () => `
    ${ground(30, 190)}
    ${arm([94, 136], [86, 162], [80, 188])}
    ${leg([96, 190], [84, 228], [70, 264], -14)}
    ${leg([104, 190], [122, 226], [134, 264], 0)}
    ${torso([104, 124], [100, 188])}
    <g class="env" transform="translate(140 64) rotate(-8)">
      ${FL('M0 0 L50 0 L50 34 L0 34Z', IVORY)}
      ${L('M0 34 L20 16')}${L('M50 34 L30 16')}
      <g class="flap">${FL('M0 0 L25 20 L50 0Z', SAND)}</g>
      <circle class="fl" cx="25" cy="20" r="3.4" fill="${TERRA}"/>
    </g>
    ${arm([115, 137], [134, 118], [146, 96])}
    ${HEAD(110, 94, -4)}
    ${marks([[52, 140, 40, 140], [56, 156, 42, 156], [52, 172, 42, 172]])}
    ${bag(26, 250, 0, .8)}`,
};

/** Returns the SVG markup for one pose. `label` becomes the accessible name. */
export function maker(pose, label = '') {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="maker" data-pose="${pose}" viewBox="0 0 220 300" ${a11y} focusable="false">
    <g fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${POSES[pose]()}</g></svg>`;
}
