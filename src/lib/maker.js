/*
  The Maker: a hand-drawn human character, modelled on Tharun (swept wavy hair,
  full beard, grey blazer with pushed-up sleeves over a black tee).

  How it is put together
  - Shapes are written as lists of points; `path()` runs a smooth pen line
    through them, and a point marked "!" is a hard corner.
  - `body()` is one torso that can lean. Sleeves, legs and hands are built along
    the joints of each pose, so he keeps the same proportions everywhere.
  - Every outline has a second, slightly offset ink line under the fill. It makes
    the line heavier on the lower right, the way a nib does.
  - Poses are drawn facing right. `FLIPPED` ones are mirrored so that he always
    faces the text he sits next to.
  Lines use pathLength=1 so the whole figure can draw itself in.
*/
export const INK = '#222321', IVORY = '#F5F2EB', TERRA = '#C87952', SAND = '#DDD7CA', SAGE = '#A7A99D';
const PAPER = '#FBF9F4', SKIN = '#DDAA87', SHADE = '#8B8E82', LIP = '#B9694A';
const r1 = (n) => Math.round(n * 10) / 10;

/* ---------- pen ---------- */

/** "x,y x,y! ..." to a smooth path through the points; "!" marks a corner. */
function path(src, closed = true) {
  const pts = (typeof src === 'string'
    ? src.trim().split(/\s+/).map((s) => { const c = s.endsWith('!'); const [x, y] = s.replace('!', '').split(',').map(Number); return [x, y, c]; })
    : src);
  const n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    // tangent handles, kept in proportion to this segment so uneven points never loop
    const handle = (a, b, corner, sign) => {
      if (corner) return [0, 0];
      const tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
      return [(sign * tx / m) * len * .34, (sign * ty / m) * len * .34];
    };
    const h1 = handle(p0, p2, p1[2], 1), h2 = handle(p1, p3, p2[2], -1);
    d += `C${r1(p1[0] + h1[0])} ${r1(p1[1] + h1[1])} ${r1(p2[0] + h2[0])} ${r1(p2[1] + h2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

const ln = (d, extra = '') => `<path class="ln" pathLength="1" d="${d}" ${extra}/>`;
const fl = (d, fill, extra = '') => `<path class="fl" d="${d}" fill="${fill}" stroke="none" ${extra}/>`;
const nib = (d) => `<path class="fl nib" d="${d}" transform="translate(1 1.1)"/>`;
/** Filled shape with an outline. */
const shape = (pts, fill) => { const d = path(pts); return nib(d) + fl(d, fill) + ln(d); };
/** Filled shape whose outline is left open between its last and first point. */
const open = (pts, fill) => { const d = path(pts, false); return nib(d) + fl(path(pts), fill) + ln(d); };
/** Part that moves on its own; CSS turns or shifts it about the joint (x, y). */
const rig = (cls, [x, y], inner) => `<g class="${cls}" style="transform-origin:${r1(x)}px ${r1(y)}px">${inner}</g>`;
/** Open pen line; `w` overrides the stroke width. */
const pen = (pts, w = 0, color = '') => ln(path(pts, false), (w ? `stroke-width="${w}" ` : '') + (color ? `stroke="${color}"` : ''));
/** Flat shape without an outline. */
const flat = (pts, fill) => fl(path(pts), fill);
const dot = (x, y, r, fill = INK) => `<circle class="fl" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
const put = (x, y, r, inner, sx = 1, sy = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(r)})${sx !== 1 || sy !== 1 ? ` scale(${sx} ${sy})` : ''}">${inner}</g>`;

/* ---------- vectors ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (v) => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m, v[1] / m]; };
const deg = (v) => Math.atan2(v[1], v[0]) * 180 / Math.PI;
/** Point `o` to the side of `p`, `along` further down direction `u`. */
const off = (p, u, o, along = 0, corner = false) => [p[0] - u[1] * o + u[0] * along, p[1] + u[0] * o + u[1] * along, corner];

/* ---------- head ---------- */

/** Three-quarter head; origin is the middle of the face. */
function head({ look = 0, lookY = 0, mood = 'smile' } = {}) {
  const mouth = {
    smile: flat('3,21! 11,23 21,19! 18,26 11,28 6,26', LIP),
    calm: pen('5,23 12,24.5 19,22', 2.4, LIP),
    oh: flat('9,20 15,20 16,25 12,28 8,25', LIP),
  }[mood];
  return `<g class="head">
    ${shape('-26,-20 -28,4 -22,26 -8,40 9,43 22,35 28,18 28,4 30,-8 27,-26 6,-38 -16,-34', SKIN)}
    ${flat('-29,-6! -21,-6! -20,4 -15,13 -6,15 2,10 9,8.500 17,9.500 24,9 29,3! 31,16 28,32 19,45 7,50 -7,47 -20,36 -27,20', INK)}
    ${mouth}
    ${shape('-25,-34 -34,-14 -31,8 -26,10! -24,-4 -20,-13! -14,-20 -10,-30! 0,-25 14,-27 28,-21! 30,-26 33,-23! 35,-36 27,-50 31,-55! 18,-59 6,-66 2,-61! -12,-66 -26,-60 -28,-55! -40,-46 -44,-30 -40,-27! -45,-12 -38,6 -29,16! -27,2', INK)}
    ${pen('-8,-33 2,-47 18,-50', 1.5, SHADE)}${pen('2,-31 12,-41 26,-41', 1.5, SHADE)}${pen('-17,-30 -12,-46 0,-56', 1.5, SHADE)}${pen('-30,-24 -30,-38 -20,-50', 1.5, SHADE)}
    ${shape('-24,-6 -32,-10 -36,-2 -32,10 -25,11', SKIN)}${pen('-31,-3 -28,-1 -29,5', 1.6)}
    ${flat('-8,-12! -2,-17.500 8,-17! 9,-13.500 0,-13.500', INK)}${flat('16,-17! 22,-18.500 28,-14! 22,-15 16,-13.500!', INK)}
    <g class="eyes">${dot(1.5 + look, -4 + lookY, 2.9)}${dot(20.5 + look, -4 + lookY, 2.7)}</g>
    ${pen('12,-7 14.500,-1 16.500,5 10,6.500', 2)}
  </g>`;
}

/* ---------- hands: wrist at 0,0 and fingers pointing along +x ---------- */
const HANDS = {
  // loose, fingers slightly curled
  rest: () => open('-3,-8 8,-10 20,-10 30,-5 34,3 29,7 20,6 11,9 -3,8', SKIN) + open('4,5 12,7 19,13 17,17 10,15 1,8', SKIN) + pen('21,-3 31,1', 1.6),
  // closed round a handle that crosses the palm
  grip: () => open('-3,-8 6,-12 17,-13 25,-8 26,3 21,11 9,12 -3,8', SKIN) + pen('17,-6 25,-5', 1.6) + pen('16,0 26,0', 1.6) + pen('15,6 23,6', 1.6) + open('0,-7 8,-15 17,-14 17,-8 8,-5', SKIN),
  // thumb and forefinger meeting at 31,2
  pinch: () => open('-3,-8 8,-11 20,-9 31,0 30,4 21,2 20,8 12,13 3,11 -3,8', SKIN) + open('3,3 14,2 27,3 31,3 28,8 17,9', SKIN) + pen('13,14 20,10', 1.6),
  // open palm carrying something on top
  flat: () => open('-3,-7 8,-7 22,-5 38,-6 43,-3 38,0 24,4 12,9 -3,8', SKIN) + open('5,-6 10,-14 16,-18 19,-15 15,-8 14,-3', SKIN),
  // fingers over the front of an object, thumb behind
  hold: () => open('-3,-8 8,-11 18,-12 29,-10 31,-6 24,-4 32,-3 33,2 24,3 30,5 28,10 18,11 8,11 -3,8', SKIN),
  // open hand, fingers spread, saying hello
  wave: () => open('-3,-8 6,-13 14,-23 19,-22 17,-11 33,-17 36,-13 21,-5 38,-4 38,1 21,3 33,9 30,13 15,10 5,11 -3,8', SKIN),
};

/* ---------- limbs ---------- */

/** Two-bone tube with a soft outer bend and a creased inner bend. Open at the top. */
function limb(a, b, c, [w0, w1, w2], fill, { creases = true, from = null } = {}) {
  const u = unit(sub(b, a)), v = unit(sub(c, b));
  const bend = u[0] * v[1] - u[1] * v[0], s = bend >= 0 ? 1 : -1;    // side the joint folds towards
  const k = Math.min(1, Math.abs(bend) + (u[0] * v[0] + u[1] * v[1] < 0 ? .4 : 0)), m = unit([u[0] + v[0], u[1] + v[1]]);
  const la = Math.hypot(...sub(b, a)), lb = Math.hypot(...sub(c, b));
  const outer = [off(a, u, -s * w0 / 2), off(mix(a, b, .5), u, -s * (w0 + w1) / 4 * 1.03), off(b, m, -s * w1 * (.5 + .1 * k)), off(mix(b, c, .55), v, -s * (w1 + w2) / 4 * 1.02), off(c, v, -s * w2 / 2, 0, true)];
  const inner = [off(c, v, s * w2 / 2, 0, true), ...(k > .45 && lb < w1 * 2 ? [] : [off(mix(b, c, .5), v, s * (w1 + w2) / 4 * 1.04)]), off(b, m, s * w1 * (.5 + .1 * k), 0, k > .45), off(mix(a, b, .55), u, s * (w0 + w1) / 4), off(a, u, s * w0 / 2)];
  const cap = off(a, u, 0, -w0 * .42);
  const line = path([...(from && s < 0 ? [from] : []), ...outer, ...inner, ...(from && s > 0 ? [from] : [])], false);
  let out = nib(line) + fl(path([...outer, ...inner, cap]), fill) + ln(line);
  if (creases && k > .3) {
    out += pen([off(b, m, s * w1 * .34, -la * .1), off(b, m, s * w1 * .1, -la * .13), off(b, m, -s * w1 * .14, -la * .1)], 1.7);
    out += pen([off(b, m, s * w1 * .3, lb * .1), off(b, m, s * w1 * .08, lb * .09), off(b, m, -s * w1 * .08, lb * .04)], 1.7);
  }
  return out;
}

/** Arm: bare forearm, pushed-up blazer sleeve, hand. `hand` = [name, extra angle, flip]. */
function arm(sh, el, wr, hand = ['rest', 0, 1], { from = null, held = '' } = {}) {
  const v = unit(sub(wr, el)), cuff = mix(el, wr, .42), [name, turn = 0, flip = 1] = hand;
  const fore = open([off(cuff, v, -10, -6, true), off(mix(el, wr, .7), v, -10), off(wr, v, -8, 3, true), off(wr, v, 8, 3, true), off(mix(el, wr, .7), v, 10.5), off(cuff, v, 10, -6, true)], SKIN);
  const h = name ? put(wr[0], wr[1], deg(v) + turn, HANDS[name](), 1, flip) : '';
  const band = shape([off(cuff, v, -16, -7, true), off(cuff, v, -17, 4, true), off(cuff, v, 0, 6), off(cuff, v, 17, 4, true), off(cuff, v, 16, -7, true), off(cuff, v, 0, -5)], SAND);
  return fore + flat([off(wr, v, -7, -6), off(wr, v, -7, 8), off(wr, v, 7, 8), off(wr, v, 7, -6)], SKIN) + held + h + limb(sh, el, off(cuff, v, 0, -4), [40, 35, 31], SAGE, { from }) + band;
}

/** Trainer; ankle at 0,0 and the sole at y = 22. */
const shoe = () => shape('-13,-4! -15,6 -15,16! 42,16! 41,9 32,4 20,1 12,-6!', INK)
  + shape('-16,15! 12,16 43,14! 43,20 40,22 -13,22 -17,20', PAPER) + pen('16,2 12,8', 1.7, IVORY) + pen('23,4 19,10', 1.7, IVORY);

/** Leg: cropped trousers with a turn-up, terracotta sock, trainer. */
function leg(hp, kn, an, foot = 0, fill = PAPER) {
  const v = unit(sub(an, kn)), hem = off(an, v, 0, -20);
  const sock = shape([off(hem, v, -9, -4, true), off(an, v, -10, 4, true), off(an, v, 10, 4, true), off(hem, v, 9, -4, true)], TERRA);
  const cuff = shape([off(hem, v, -17, -7, true), off(hem, v, -17.5, 4, true), off(hem, v, 0, 6), off(hem, v, 17.5, 4, true), off(hem, v, 17, -7, true), off(hem, v, 0, -5)], fill);
  return sock + put(an[0], an[1], foot, shoe()) + limb(hp, kn, off(hem, v, 0, -4), [54, 42, 33], fill) + cuff;
}

/* ---------- torso ---------- */

const NEAR_PANEL = shape('-19,-12! -34,2 -50,12 -59,32 -57,84 -54,126 -61,172! -34,180 -4,177! -11,140 -11,106! -6,62 -12,22', SAGE);
const NEAR_LAPEL = shape('-18,-13! -28,8 -40,24! -31,30! -37,38! -26,76 -11,108! -7,62 -13,20', SAGE);
const POCKET = pen('-48,128! -22,133!', 2) + pen('-48,128 -47,138 -22,143! -22,133!', 1.7) + dot(-15, 121, 2.4);

/** Torso from the hip point up. Returns world-space joints plus the drawn layers. */
function body(hip, lean = 0, { strap = false, seated = false } = {}) {
  const a = lean * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const at = (x, y) => [hip[0] + x * cos - (y - 160) * sin, hip[1] + x * sin + (y - 160) * cos];
  const [ox, oy] = at(0, 0);
  const draw = put(ox, oy, lean, `
    ${shape('-15,-40! -15,-10 -20,2! 0,18 20,2! 14,-10 13,-40!', SKIN)}
    ${flat('-14,-34! 0,-22 13,-28! 13,-20 4,-10 -14,-18!', LIP)}
    ${shape('-20,-2! -8,9 6,10 18,-2! 34,20 ' + (seated ? '30,118! -20,150! -22,60' : '34,164! -20,166! -22,60'), INK)}
    ${shape('17,-10! 30,2 43,12 51,30 48,84 ' + (seated ? '46,124! 24,124!' : '47,128 53,168! 42,173 28,173! 23,140 25,104!') + ' 29,60 25,20', SAGE)}
    ${NEAR_PANEL}
    ${shape('16,-11! 27,8 37,20! 30,27! 35,33! 32,72 25,106! 28,60 24,20', SAGE)}
    ${NEAR_LAPEL}
    ${POCKET}
    ${pen('41,62! 49,60!', 1.8)}
    ${strap ? pen('26,0 6,60 -20,112 -55,150', 6.5) + pen('26,0 6,60 -20,112 -55,150', 3.4, TERRA) : ''}`);
  // the near side of the blazer again, to fall over the lap when he sits
  const panel = put(ox, oy, lean, NEAR_PANEL + NEAR_LAPEL + POCKET);
  return { at, draw, panel, near: at(-41, 34), top: at(-52, 14), far: at(35, 32), hipN: at(-24, 160), hipF: at(20, 160), head: (tilt = 0, opt) => { const [x, y] = at(2, -56); return put(x, y, lean * .4 + tilt, head(opt)); } };
}

/* ---------- props ---------- */

/** Tool satchel standing on the floor; origin at its bottom centre. */
const bag = () => `<g class="bag">
  ${shape('-22,-50! -26,-84 -19,-96! -13,-84 -11,-50!', SAND)}${pen('-25,-82 -14,-83', 1.7)}${flat('-22,-91! -19,-97! -16,-91!', INK)}
  ${shape('8,-50! 14,-88! 25,-86! 20,-50!', PAPER)}${pen('14,-79 19,-78', 1.6)}${pen('12.500,-71 17.500,-70', 1.6)}${pen('11,-63 16,-62', 1.6)}
  ${pen('-36,-50 -30,-74 0,-78 30,-74 37,-50', 3)}
  ${shape('-42,-52! 0,-56 42,-52! 45,-24 42,0! 0,2 -42,0! -45,-26', TERRA)}
  ${shape('-43,-53! 0,-57 43,-53! 42,-34 26,-22 0,-19 -26,-22 -42,-34', TERRA)}
  ${shape('-6,-27! 6,-27! 6,-12 0,-9 -6,-12', SAND)}${dot(0, -17, 1.8)}
  ${pen('-36,-6 -10,-4.500', 1.4)}</g>`;
const floor = (x1, x2) => pen(`${x1},562 ${(x1 + x2) / 2},563.500 ${x2},562`, 2);
const box = (x, y, w, h, fill, glyph = '') => shape(`${x},${y}! ${x + w},${y - 1}! ${x + w + 1},${y + h}! ${x - 1},${y + h}!`, fill) + glyph;

/* ---------- poses (440 x 600, floor at 562) ---------- */
export const POSES = {
  /* Hero: on a crate, one leg over the other, sketching. */
  sit() {
    const b = body([176, 396], 7, { seated: true });
    return `
    ${floor(30, 416)}
    ${shape('66,412! 250,410! 252,562! 64,562!', SAND)}${pen('66,450 160,449 251,450', 2)}${pen('65,508 160,507 251,508', 2)}
    ${dot(80, 430, 2.4)}${dot(80, 480, 2.4)}${dot(80, 536, 2.4)}
    ${put(362, 562, 0, bag())}
    ${arm(b.far, [266, 304], [294, 320], ['', 0])}
    ${b.draw}
    ${leg([212, 376], [266, 386], [262, 540])}
    ${leg([196, 380], [294, 364], [308, 446], 10)}
    ${flat('150,352! 206,350! 214,382 206,402! 180,409! 150,409!', PAPER)}${pen('207,400 192,407 150,410')}
    ${b.panel}
    <g class="book">${shape('232,346! 326,322! 338,330! 244,356!', TERRA)}${shape('230,340! 276,322 324,316! 334,326! 286,334 242,350!', PAPER)}
    ${pen('276,323 287,334', 1.6)}<path class="scribble" pathLength="1" d="M248 340 C256 332 262 342 268 334 M294 325 C300 318 304 328 310 321 L320 322" stroke="${TERRA}" stroke-width="2"/></g>
    ${b.head(8, { look: 1, lookY: 2 })}
    ${rig('hand-draw', b.near, arm(b.near, [160, 346], [222, 316], ['pinch', 4], { from: b.top, held: put(252, 316, 32, shape('-34,-3.500! 14,-3.500! 24,0! 14,3.500! -34,3.500!', TERRA) + flat('17,-2.500! 24,0! 17,2.500!', INK)) }))}`;
  },

  /* About: leaning in with a magnifying glass; the eye behind the lens is bigger. */
  look() {
    const b = body([176, 350], 9);
    return `
    ${floor(50, 390)}${put(84, 562, 0, bag())}
    ${leg(b.hipF, [232, 444], [244, 540])}
    ${leg(b.hipN, [160, 450], [136, 536], -4)}
    ${rig('glass', [284, 262], arm(b.far, [298, 296], [288, 246], ['', 0]))}
    ${b.draw}${b.head(5, { look: 2, mood: 'oh' })}
    ${rig('glass', [284, 262], `
      ${shape('268,196! 276,193! 289,232! 280,236!', INK)}
      <circle class="fl" cx="258" cy="156" r="37" fill="${PAPER}" stroke="none"/>
      ${flat('228,136 258,120 288,136 294,158 280,184 258,192 236,186 222,160', SKIN)}
      ${flat('232,136! 252,125 278,131! 276,138 254,134', INK)}
      ${shape('234,160 246,147 264,146 280,158 264,170 246,170', PAPER)}
      <g class="eyes">${dot(259, 158, 10.5)}${dot(263, 154, 3, PAPER)}</g>
      <circle class="ln" pathLength="1" cx="258" cy="156" r="37" stroke-width="7"/>
      <circle class="ln" pathLength="1" cx="258" cy="156" r="37" stroke="${TERRA}" stroke-width="2.4"/>
      ${pen('234,142 240,133 249,128', 3, PAPER)}
      ${put(288, 246, -106, HANDS.grip())}`)}
    ${arm(b.near, [112, 270], [146, 326], ['rest', 6], { from: b.top })}
    <g class="spark">${pen('312,122 324,114', 2.4)}${pen('317,148 332,146', 2.4)}${pen('298,102 304,89', 2.4)}</g>`;
  },

  /* Toolkit: stacking blocks on the workbench. One block per group of skills. */
  sort() {
    const b = body([140, 350], 5);
    const glyph = {
      chat: pen('8,12! 32,12! 32,26! 20,26! 14,32! 14,26! 8,26! 8,12!', 2),
      code: pen('15,13! 8,21! 15,29!', 2.2) + pen('27,13! 34,21! 27,29!', 2.2),
      loop: pen('30,14 20,10 11,18 13,28 23,31 31,24', 2.2) + pen('31,8! 31,15! 24,15!', 2.2),
      bars: pen('11,30! 11,22!', 3.4) + pen('21,30! 21,12!', 3.4) + pen('31,30! 31,18!', 3.4),
      dots: dot(13, 21, 2.8) + dot(21, 21, 2.8) + dot(29, 21, 2.8),
    };
    const cube = (i, x, y, fill, g) => `<g class="block" data-block="${i}">${put(x, y, 0, box(0, 0, 42, 42, fill, glyph[g]))}</g>`;
    return `
    ${floor(40, 420)}
    ${leg(b.hipF, [184, 448], [196, 540])}
    ${leg(b.hipN, [118, 450], [104, 540])}
    ${rig('place', b.far, arm(b.far, [226, 300], [262, 284], ['', 0]))}
    ${b.draw}
    ${shape('232,412! 246,412! 240,562! 230,562!', SAND)}${shape('392,412! 406,412! 412,562! 402,562!', SAND)}${pen('240,500 402,500', 2)}
    ${shape('214,396! 424,395! 424,412! 214,412!', SAND)}
    ${cube(3, 370, 353, SAGE, 'bars')}${cube(2, 322, 353, PAPER, 'code')}${cube(1, 344, 310, TERRA, 'chat')}${cube(4, 230, 353, SAND, 'dots')}
    ${b.head(8, { look: 2, lookY: 2, mood: 'calm' })}
    <g class="drop">${cube(0, 280, 258, PAPER, 'loop')}</g>${rig('place', b.far, put(262, 284, -14, HANDS.hold(), .9, .9))}
    ${arm(b.near, [142, 316], [212, 334], ['rest', 8], { from: b.top })}`;
  },

  /* Work: on the floor against his bag, laptop on his knees. */
  screen() {
    const b = body([150, 540], -13, { seated: true });
    return `
    ${floor(24, 420)}
    ${put(62, 562, -7, bag(), 1.15, 1.15)}
    ${leg([176, 506], [282, 446], [326, 540], 0)}
    ${arm(b.far, [226, 432], [262, 414], ['rest', 6])}
    ${b.draw}
    ${leg([176, 520], [252, 436], [282, 540], 0)}
    ${flat('140,500! 168,492! 200,512 201,532! 182,553! 150,559!', PAPER)}
    ${pen('200,533 180,554 150,559', 0)}
    ${b.panel}
    ${b.head(17, { look: 2, lookY: 2 })}
    <g class="bubbles">
      ${rig('bub', [330, 330], shape('306,300! 350,299! 350,326! 322,326! 314,335! 314,326! 306,326!', PAPER) + dot(318, 313, 2.4) + dot(328, 313, 2.4) + dot(338, 313, 2.4))}
      ${rig('bub', [366, 280], shape('352,252! 396,251! 396,278! 388,278! 388,287! 380,278! 352,278!', TERRA) + pen('384,265! 377,272! 364,258!', 2.6, PAPER))}
    </g>
    ${shape('214,424! 292,408! 296,415! 218,432!', SAND)}
    ${shape('290,410! 318,344! 326,346! 298,415!', INK)}
    ${rig('type', b.near, arm(b.near, [146, 470], [212, 424], ['rest', 14], { from: b.top }))}`;
  },

  /* Journey: walking on, satchel across his body. Scrolling moves his legs and arms. */
  walk() {
    const b = body([204, 346], 4, { strap: true });
    return `
    ${floor(40, 400)}
    ${rig('arm-f', b.far, arm(b.far, [276, 270], [316, 300], ['rest', -8]))}
    ${rig('leg-f', b.hipF, leg(b.hipF, [276, 434], [303, 524], -12))}
    ${rig('leg-n', b.hipN, leg(b.hipN, [172, 446], [100, 516], 34))}
    ${b.draw}
    ${rig('satchel', [140, 300], put(142, 392, 6, bag(), .86, .86))}
    ${b.head(-2, { look: 2 })}
    ${rig('arm-n', b.near, arm(b.near, [128, 284], [146, 344], ['rest', 0], { from: b.top }))}`;
  },

  /* Recognition: hanging a framed picture, checking that it is straight. */
  frame() {
    const b = body([150, 348], 3);
    return `
    ${floor(40, 400)}
    ${leg(b.hipF, [186, 446], [192, 540])}
    ${leg(b.hipN, [124, 448], [112, 540])}
    ${arm(b.far, [252, 262], [292, 236], ['', 0])}
    ${b.draw}${b.head(-6, { look: 2, lookY: -1 })}
    ${rig('picture', [324, 77], `
      ${pen('278,118! 324,78! 368,118!', 2)}${dot(324, 77, 4)}
      ${shape('256,116! 392,116! 392,226! 256,226!', TERRA)}${shape('268,128! 380,128! 380,214! 268,214!', PAPER)}
      ${flat('269,213! 269,196 292,168 310,186 334,154 379,200! 379,213!', SAGE)}${pen('269,196 292,168 310,186 334,154 379,200', 2)}
      ${dot(292, 148, 8, TERRA)}`)}
    ${put(290, 236, -30, HANDS.hold())}
    ${arm(b.near, [150, 306], [234, 236], ['hold', 8], { from: b.top })}`;
  },

  /* Contact: waving, with a letter for you on his palm. */
  mail() {
    const b = body([164, 350], -2);
    return `
    ${floor(50, 390)}${put(330, 562, 0, bag())}
    ${leg(b.hipF, [206, 448], [220, 540])}
    ${leg(b.hipN, [142, 450], [130, 540])}
    ${arm(b.far, [244, 296], [296, 262], ['', 0])}
    ${b.draw}${b.head(-3, { look: 1 })}
    ${put(296, 262, -3, HANDS.flat())}
    ${rig('env', [340, 250], `
      ${shape('286,176! 400,172! 402,250! 288,253!', SAND)}
      ${rig('flap-back', [343, 174], shape('286,176! 400,172! 346,126 340,126', SAND))}
      <g class="letter">${shape('297,182! 390,179! 391,244! 299,246!', PAPER)}${pen('310,196 352,195', 2)}${pen('310,207 376,205', 2)}${pen('310,218 366,216', 2)}</g>
      ${shape('286,176! 344,220 400,172! 402,250! 288,253!', PAPER)}${pen('288,253! 330,210!', 2)}${pen('402,250! 358,208!', 2)}
      ${rig('flap', [343, 174], shape('286,176! 400,172! 346,224 340,224', SAND) + dot(343, 216, 7, TERRA))}`)}
    ${rig('wave', [82, 262], arm(b.near, [82, 262], [62, 196], ['wave', 4], { from: b.top }))}`;
  },
};

/* Poses that need a tighter frame than 440 x 600. */
const VIEW = { screen: '0 225 440 350' };
const FLIPPED = new Set(['sit', 'look', 'screen', 'frame', 'mail']);

/** Returns the SVG markup for one pose. `label` becomes the accessible name. */
export function maker(pose, label = '') {
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  const flip = FLIPPED.has(pose);
  return `<svg class="maker" data-pose="${pose}"${flip ? ' data-flip' : ''} viewBox="${VIEW[pose] || '0 0 440 600'}" ${a11y} focusable="false">
    <g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${flip ? ' transform="matrix(-1 0 0 1 440 0)"' : ''}>${POSES[pose]()}</g></svg>`;
}
