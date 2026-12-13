// The scene behind the conversation in the Desktop and mobile apps: Clawd's
// room on a snowy Christmas, printed in halftone. Every object is round dots on
// one grid, big dots where a shape is solid and smaller ones toward its edges,
// over flat washes of color. A Christmas edition of Ishu Agrawal's rainy-window.
//
// It is mirrored around the conversation, which covers the middle, and each
// side has an outer and an inner group, so the margins look full whether the
// sidebar is open or closed and as the window widens. Right, outer: the snowy
// window, a shelf with candles, a teapot and stockings, and Clawd
// at the desk in a Santa hat, typing on his laptop. Right, inner: a clock in a
// wreath over the Christmas tree and presents. Left, inner: a picture of Santa,
// a shelf of records, and a fireplace with stockings and a nutcracker. Left,
// outer: a hanging pothos, a guitar and a gingerbread house. A garland of
// lights and paper snowflakes hang along the top, and the desk runs along the
// bottom.
//
// It's one drawing that never changes, animated with SMIL, SVG's own
// animation. The desktop app moves a backdrop only if it passes the app's
// check (see BASE_STYLE), and otherwise draws a still copy. The drawing has
// no viewBox: its units are the window's own pixels, anchored to the window's
// edges by nested svgs. Both palettes follow the app's text color (see
// `themed`). There are no words in it.

import { christmasOutfit } from './clawd/christmas'
import { clawdSheet } from './clawd/sheet'
import type { Activity } from './clawd/sheet'

// The prompt box's bottom edge sits about this far above the window's bottom,
// and the desk's top this far.
const SILL = 31
const DESK = 64
// The dot grid: one dot every 6px, its radius set by density, from a full dot
// (0) to a speck (4).
const PITCH = 6
const RADII = [2.6, 2.1, 1.6, 1.15, 0.75]

// The right side keeps this much empty wall between it and the window's edge.
const PAD = 30
// The window's glass, in the top right, measured from the right edge.
const GX = -204
const GY = 112
const GW = 168
const GH = 220
// The two shelves, over Clawd and over the lamp, sit this far down the window.
const SHELF_AT = '62%'
// Snow falls through three tiles: near, middle and far.
const NEAR = 192
const MID = 168
const FAR = 144

const LIGHT: Record<string, string> = {
  top: '#F2ECE2', mid: '#EFE7DB', bottom: '#EEDFCA', cool: '#BCC8EE', rose: '#EFC9D6', warm: '#F7C48A', floor: '#F3D3B1',
  tex: '#DDD1BE', shade: '#D8C6AA',
  winTop: '#86A2E2', winBot: '#C4D4F4', sky: '#5664D6', hill: '#7286D0', hill2: '#5464BE', tree: '#3E4B9E', sun: '#F2A35E', moon: '#F3ECD8', star: '#E9E1CE',
  rain: '#5E6BAE', glass: '#FFFFFF',
  frame: '#4A4E8C', curtain: '#DE7F7A', curtainDark: '#B94A52', tie: '#E8A63A', leaf: '#4E8A52', leaf2: '#86B672', pot: '#C9765A',
  mat: '#F8F3EA', print: '#E8A3A6',
  deskTop: '#DCC6A2', deskDot: '#C4A67D', deskFront: '#C2A47C', deskLine: '#8E7048', drawer: '#E4CFAA',
  lamp: '#F2A25C', lampOff: '#B9A58C', metal: '#4A4E8C', bulb: '#FFD38A', box: '#A9815E', vinyl: '#2A2633', label: '#F2A25C', note: '#4A4E8C',
  wire: '#7A7488', puff: '#8E8AA6', mug: '#FFFDF8', rad: '#8E97C2', sleeveA: '#E8A3A6', sleeveB: '#7D92D8', wax: '#EFC7A8', flame: '#F29A4A', guitar: '#D7894E',
  ao: '#C9B596',
  snow: '#FFFFFF', snowHill: '#E4ECFA', snowHill2: '#F8FBFF', pine: '#3F8258', pine2: '#69A876', pineDark: '#2C6445', red: '#D0424A', redDark: '#A52D3A', gold: '#E8A63A',
  art: '#8FA6D6', artDot: '#7C94C9', skin: '#F2BC98', cheek: '#E88F82', fur: '#FFFDF8', furDark: '#D9DCEA', ink: '#33283A',
}
const DARK: Record<string, string> = {
  top: '#13152E', mid: '#181A35', bottom: '#221A35', cool: '#3B4AB8', rose: '#7A3F8C', warm: '#F2A25C', floor: '#C9704A',
  tex: '#20234A', shade: '#33284F',
  winTop: '#0B1030', winBot: '#28326E', sky: '#4552B8', hill: '#222A62', hill2: '#181E4C', tree: '#10153A', sun: '#F3ECD8', moon: '#F3ECD8', star: '#E9E1CE',
  rain: '#9AA6E8', glass: '#C9D2FF',
  frame: '#7D84CC', curtain: '#A33E50', curtainDark: '#74293C', tie: '#E0A548', leaf: '#4C8058', leaf2: '#6FA06C', pot: '#A85E46',
  mat: '#1C1F3E', print: '#A06A88',
  deskTop: '#3A2D4C', deskDot: '#54436C', deskFront: '#241C35', deskLine: '#7C6AA2', drawer: '#43375C',
  lamp: '#F6B25E', lampOff: '#5A4E6E', metal: '#7D84CC', bulb: '#FFC774', box: '#6E5888', vinyl: '#0D0F22', label: '#F2A25C', note: '#F3E6CB',
  wire: '#4A4570', puff: '#D9D3F0', mug: '#F4E8D8', rad: '#535C99', sleeveA: '#A06A88', sleeveB: '#4E5FAE', wax: '#E9DCC8', flame: '#FFB25E', guitar: '#B5703F',
  ao: '#020208',
  snow: '#F1F4FF', snowHill: '#7482C4', snowHill2: '#B4C0EC', pine: '#3A7B56', pine2: '#62A678', pineDark: '#24553F', red: '#D6454C', redDark: '#962B3C', gold: '#F8C65C',
  art: '#1E2858', artDot: '#2C397A', skin: '#EBB18C', cheek: '#E0857A', fur: '#F6F1EA', furDark: '#C5C6DC', ink: '#1A1424',
}

// The app checks a backdrop before it lets it move: no media queries but
// reduced motion's, no viewport units, a short list of CSS functions. So the
// scene can't ask `prefers-color-scheme` which palette to use. Instead it reads
// the app's text color, which the app sets on the drawing (`currentColor`):
// dark ink in light mode, cream in dark mode. Each palette color is a relative
// color from it, moving from its light value to its dark one as the text gets
// lighter.
function toOklch(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const [r, g, b] = [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const h = (Math.atan2(B, A) * 180) / Math.PI
  return [L, Math.hypot(A, B), h < 0 ? h + 360 : h]
}
// How dark the window is, from the text's lightness `l`: 0 in light mode, 1 in dark.
const NIGHT = 'clamp(0, (l - .35) / .45, 1)'
const f4 = (v: number) => (Math.round(v * 10000) / 10000).toString()
function themed(light: string, dark: string, alpha = '') {
  const [l1, c1, h0] = toOklch(light)
  const [l2, c2, h3] = toOklch(dark)
  // A pure gray has no hue of its own, so it borrows the other's.
  const h1 = c1 < 0.002 ? h3 : h0
  const h2 = c2 < 0.002 ? h0 : h3
  let dh = h2 - h1
  if (dh > 180) dh -= 360
  if (dh < -180) dh += 360
  const ch = (a: number, d: number) => (Math.abs(d) < 1e-4 ? f4(a) : `calc(${f4(a)} + ${f4(d)} * ${NIGHT})`)
  return `oklch(from currentColor ${ch(l1, l2 - l1)} ${ch(c1, c2 - c1)} ${ch(h1, dh)}${alpha ? ` / ${alpha}` : ''})`
}
const PALETTE = Object.keys(LIGHT)
  .map(k => `--${k}:${themed(LIGHT[k] as string, DARK[k] as string)}`)
  // The sun shows by day, the moon and stars by night.
  .concat([`--daySun:${themed('#F2A35E', '#F2A35E', `calc(1 - ${NIGHT})`)}`, `--moon:${themed('#F3ECD8', '#F3ECD8', NIGHT)}`, `--star:${themed('#E9E1CE', '#E9E1CE', NIGHT)}`])
  .join(';')
const PAINT = [
  'tex', 'shade', 'sky', 'hill', 'hill2', 'tree', 'sun', 'daySun', 'moon', 'star', 'rain', 'glass', 'frame', 'curtain', 'curtainDark', 'tie',
  'leaf', 'leaf2', 'pot', 'mat', 'print', 'deskTop', 'deskDot', 'deskFront', 'deskLine', 'drawer', 'lamp', 'lampOff', 'metal', 'bulb', 'box', 'vinyl',
  'label', 'note', 'wire', 'warm', 'puff', 'mug', 'rad', 'sleeveA', 'sleeveB', 'wax', 'flame', 'guitar', 'ao',
  'snow', 'snowHill', 'snowHill2', 'pine', 'pine2', 'pineDark', 'red', 'redDark', 'gold', 'art', 'artDot', 'skin', 'cheek', 'fur', 'furDark', 'ink',
]
const STOPS = ['top', 'mid', 'bottom', 'winTop', 'winBot', 'cool', 'rose', 'warm', 'floor', 'bulb', 'ao']

// Everything that moves is SMIL, SVG's own animation elements: the desktop
// app's frame runs them and not CSS animation. Each helper wraps a group in a
// loop; a negative delay starts it partway through, so copies fall out of step.
const loop = (dur: number, delay = 0) => `dur="${dur}s" repeatCount="indefinite"${delay ? ` begin="${delay.toFixed(2)}s"` : ''}`
// Slide a group by (dx, dy) and jump back, optionally fading out as it goes.
const drift = (inner: string, dx: number, dy: number, dur: number, delay = 0, fade = false) =>
  `<g><animateTransform attributeName="transform" type="translate" from="0 0" to="${dx} ${dy}" ${loop(dur, delay)}/>` +
  (fade ? `<animate attributeName="opacity" from="1" to="0" ${loop(dur, delay)}/>` : '') +
  `${inner}</g>`
// Switch a group's opacity through values, evenly spaced.
const blink = (inner: string, values: string, dur: number, delay = 0) =>
  `<g><animate attributeName="opacity" values="${values}" calcMode="discrete" ${loop(dur, delay)}/>${inner}</g>`
// Turn a group about (cx, cy) through angles, smoothly or in ticks.
const turn = (inner: string, angles: number[], cx: number, cy: number, dur: number, discrete = false) =>
  `<g><animateTransform attributeName="transform" type="rotate" values="${angles.map(a => `${a} ${cx} ${cy}`).join(';')}"${discrete ? ' calcMode="discrete"' : ''} ${loop(dur)}/>${inner}</g>`
// Scale a group about (cx, cy) through factors.
const pulse = (inner: string, scales: string, cx: number, cy: number, dur: number, delay = 0) =>
  `<g transform="translate(${cx} ${cy})"><g><animateTransform attributeName="transform" type="scale" values="${scales}" calcMode="discrete" ${loop(dur, delay)}/><g transform="translate(${-cx} ${-cy})">${inner}</g></g></g>`

const BASE_STYLE = [
  `svg{${PALETTE}}`,
  PAINT.map(k => `.f-${k}{fill:var(--${k})}.s-${k}{stroke:var(--${k})}`).join(''),
  STOPS.map(k => `.s-${k}{stop-color:var(--${k})}`).join(''),
  '.o-cool{opacity:.43}.o-rose{opacity:.3}.o-floor{opacity:.4}.o-warm{opacity:.52}.o-tex{opacity:.5}',
].join('')

// A stable pseudo-random number in [0, 1) for index i.
function nz(i: number) {
  let n = Math.imul(i ^ 0x9e3779b9, 2654435761)
  n ^= n >>> 15
  return ((n >>> 0) % 10000) / 10000
}

const r = (x: number, y: number, w: number, h: number, cls: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"${extra ? ' ' + extra : ''}/>`
const c = (x: number, y: number, rad: number, cls: string, extra = '') =>
  `<circle cx="${x}" cy="${y}" r="${rad}"${cls ? ` class="${cls}"` : ''}${extra ? ' ' + extra : ''}/>`
const e = (x: number, y: number, rx: number, ry: number, cls: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${cls}"/>`
// Circles gathered into one path per class and size, each a zero-length stroke
// with a round cap: one shape to paint rather than one per circle.
function beads() {
  const runs = new Map<string, string>()
  return {
    add(cls: string, x: number, y: number, rad: number) {
      const key = `class="${cls.replace('f-', 's-')}" stroke-width="${rad * 2}"`
      runs.set(key, (runs.get(key) ?? '') + `M${+x.toFixed(1)} ${+y.toFixed(1)}h0`)
    },
    svg: () => [...runs].map(([key, d]) => `<path d="${d}" ${key} stroke-linecap="round"/>`).join(''),
  }
}
// Anchors: a point on the window's edge that a group draws from.
const at = (x: string, y: string, inner: string) => `<svg x="${x}" y="${y}" width="1" height="1" overflow="visible">${inner}</svg>`
// Print shapes in the grid's dots at a density, from 0 (full dots) to 4. Each
// shape's paint becomes a pattern: a 6px tile holding one dot of that size in
// that paint. (Masks would do the same, but the app times each frame of a
// moving backdrop and holds a slow one still, and a hundred masks are slow.)
const DOTS = new Map<string, string>()
function dotPaint(density: number, paint: string) {
  const key = `${density}|${paint}`
  let id = DOTS.get(key)
  if (id === undefined) {
    id = `p${DOTS.size}`
    DOTS.set(key, id)
  }
  return `url(#${id})`
}
const dotted = (density: number, inner: string) =>
  inner
    .replace(/class="([fs])-([A-Za-z0-9]+)"/g, (_, kind: string, name: string) => `${kind === 'f' ? 'fill' : 'stroke'}="${dotPaint(density, `var(--${name})`)}"`)
    .replace(/style="fill:([^";]+)"/g, (_, paint: string) => `fill="${dotPaint(density, paint)}"`)
    .replace(/ fill="(#[0-9A-Fa-f]{3,8})"/g, (_, paint: string) => ` fill="${dotPaint(density, paint)}"`)
function dotPatterns() {
  let o = ''
  for (const [key, id] of DOTS) {
    const [density, paint] = key.split('|') as [string, string]
    o += `<pattern id="${id}" width="${PITCH}" height="${PITCH}" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="${RADII[Number(density)]}" style="fill:${paint}"/></pattern>`
  }
  return o
}
// A line of dots, one every grid step.
const dline = (d: string, cls: string, width = 4.6) => `<path d="${d}" class="${cls}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 ${PITCH}"/>`
// A shape that dissolves at its edge: full dots at its heart, then smaller
// ones in rings around it. `shape(k)` draws it grown by a factor k, and each
// ring is [k, density], outermost first.
const halftone = (shape: (k: number) => string, rings: [number, number][] = [[1.5, 3], [1.25, 2], [1, 0]]) =>
  rings.map(([k, density]) => dotted(density, shape(k))).join('')

// Clawd's masks: his own grid of one dot per pixel, at the same pitch once he
// is drawn six times his size. His frames are many shapes in many colors, so
// one mask over them all is cheaper than a pattern for each.
function masks() {
  const own = 'maskUnits="userSpaceOnUse" x="-40" y="-40" width="110" height="80"'
  let o = ''
  RADII.forEach((rad, k) => {
    if (k === 1 || k === 4) return
    o += `<pattern id="pc${k}" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r="${(rad / PITCH).toFixed(3)}" fill="#fff"/></pattern>`
    o += `<mask id="c${k}" ${own}><rect x="-40" y="-40" width="110" height="80" fill="url(#pc${k})"/></mask>`
  })
  return o
}

// Snow: round flakes, tiled so a pattern height of fall loops. Each flake stays
// clear of the tile's edges, so none is cut.
function snowPattern(id: string, w: number, h: number, n: number, rad: number, seed: number) {
  let d = ''
  for (let i = 0; i < n; i++) {
    const k = rad * (0.75 + nz(seed + 80 + i) * 0.4)
    d += c(+(4 + nz(seed + i) * (w - 8)).toFixed(1), +(4 + nz(seed + 40 + i) * (h - 8)).toFixed(1), +k.toFixed(2), '')
  }
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><g class="f-snow">${d}</g></pattern>`
}

function defs() {
  const radial = (id: string, stop: string, cx = 0.5, cy = 0.5, rad = 0.5) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${rad}"><stop offset="0" class="${stop}"/><stop offset=".45" class="${stop}" stop-opacity=".42"/><stop offset="1" class="${stop}" stop-opacity="0"/></radialGradient>`
  return (
    '<defs>' +
    '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s-top"/><stop offset=".55" class="s-mid"/><stop offset="1" class="s-bottom"/></linearGradient>' +
    '<linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s-winTop"/><stop offset="1" class="s-winBot"/></linearGradient>' +
    radial('gCool', 's-cool', 0.9, 0.2, 0.6) +
    radial('gRose', 's-rose', 0.12, 0.14, 0.55) +
    radial('gFloor', 's-floor', 0.5, 1.05, 0.7) +
    radial('gWarm', 's-warm') +
    radial('gBulb', 's-bulb') +
    `<pattern id="tex" width="${PITCH}" height="${PITCH}" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" class="f-tex"/></pattern>` +
    masks() +
    dotPatterns() +
    snowPattern('snow-near', 132, NEAR, 22, 2.8, 500) +
    snowPattern('snow-mid', 108, MID, 26, 1.9, 900) +
    snowPattern('snow-far', 96, FAR, 24, 1.2, 700) +
    swagPattern() +
    `<clipPath id="glass"><rect x="${GX}" y="${GY}" width="${GW}" height="${GH}"/></clipPath>` +
    '</defs>'
  )
}


// Pixels as rows of characters, each looked up in `paints` (a palette name);
// a run of one paint is one rect, `size` px a pixel.
function sprite(rows: string[], paints: Record<string, string>, size: number, x = 0, y = 0) {
  const runs = new Map<string, string>()
  rows.forEach((row, j) => {
    let i = 0
    while (i < row.length) {
      const ch = row[i] as string
      let n = 1
      while (row[i + n] === ch) n++
      const paint = paints[ch]
      if (paint) runs.set(paint, `${runs.get(paint) ?? ''}M${x + i * size} ${y + j * size}h${n * size}v${size}h-${n * size}z`)
      i += n
    }
  })
  return [...runs].map(([paint, d]) => `<path d="${d}" class="f-${paint}"/>`).join('')
}

// Pine boughs along a line from x0 to x1, hanging in scallops, with berries.
function boughs(x0: number, x1: number, y: number, dip = 7, swag = 54) {
  const a = beads()
  const b = beads()
  const berries = beads()
  for (let x = x0, i = 0; x <= x1; x += 9, i++) {
    const yy = y + Math.abs(Math.sin(((x - x0) / swag) * Math.PI)) * dip
    a.add(i % 3 ? 'f-pine' : 'f-pineDark', x, yy, 7)
    if (i % 2) b.add('f-pine2', x, yy - 3, 4)
    if (i % 4 === 2) berries.add(i % 8 === 2 ? 'f-red' : 'f-gold', x, yy + 2, 2.6)
  }
  return dotted(0, a.svg()) + dotted(1, b.svg()) + berries.svg()
}

// A stocking hanging from (x, y): a fur cuff, the leg, and a toe to the right.
function stocking(x: number, y: number, cls: string, toe: string) {
  return (
    dotted(0, `<path d="M${x + 2} ${y + 8}h16v20q12 0 12 9q0 7 -9 7h-13q-6 0 -6 -7z" class="${cls}"/>`) +
    dotted(0, `<path d="M${x + 18} ${y + 28}q12 0 12 9q0 7 -9 7h-3z" class="${toe}"/>`) +
    dotted(0, r(x, y, 20, 10, 'f-fur'))
  )
}

// A bow centered on (x, y).
const bow = (x: number, y: number, k = 1, cls = 'f-red', knot = 'f-redDark') =>
  dotted(0, `<path d="M${x} ${y}l${-18 * k} ${-9 * k}v${18 * k}zM${x} ${y}l${18 * k} ${-9 * k}v${18 * k}zM${x - 3 * k} ${y}l${-8 * k} ${22 * k}h${8 * k}zM${x + 3 * k} ${y}l${8 * k} ${22 * k}h${-8 * k}z" class="${cls}"/>`) +
  c(x, y, 4.2 * k, knot)

// Santa's sleigh and two reindeer, small and far away.
const SLEIGH = [
  '..x...........x.x.....x.x.',
  '..xx...........xx......xxx',
  'x.xxx.......xxxxx...xxxxx.',
  'xxxxxxx.o.o.xxxx.o.oxxxx..',
  '.xxxxx......x..x....x..x..',
  'xxxxxxxx...x....x..x....x.',
]

// The view through the window: a halftone sky, the sun or the moon and stars,
// a cloud, snowy hills, pines and a lit cabin, the sleigh flying by, three
// layers of snow, and frost on the glass.
function windowView() {
  let v = r(GX, GY, GW, GH, '', 'fill="url(#winSky)"')
  v += dotted(2, r(GX, GY, GW, 36, 'f-sky')) + dotted(3, r(GX, GY + 36, GW, 42, 'f-sky')) + dotted(4, r(GX, GY + 78, GW, 48, 'f-sky'))
  v += halftone(k => c(-150, 168, 18 * k, 'f-daySun'), [[1.9, 4], [1.45, 2], [1, 0]])
  let stars = ''
  for (let i = 0; i < 7; i++) {
    const x = GX + 12 + Math.floor(nz(600 + i) * (GW - 24))
    const y = GY + 10 + Math.floor(nz(620 + i) * 96)
    stars += blink(c(x, y, 1.6, 'f-star'), '1;.4', 3, -(i % 3))
  }
  const flight = beads()
  SLEIGH.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '.') flight.add('f-gold', i * 2.2, j * 2.2, ch === 'x' ? 1.15 : 0.6)
    }),
  )
  // It crosses in a third of the loop and waits out of sight; with no motion it
  // hangs in the sky.
  const sleigh = `<g transform="translate(${GX + 22} ${GY + 58}) rotate(-8)"><g><animateTransform attributeName="transform" type="translate" values="-90 0;160 0;160 0" keyTimes="0;.36;1" ${loop(28)}/>${flight.svg()}</g></g>`
  v += halftone(k => c(-82, 156, 15 * k, 'f-moon'), [[1.9, 4], [1.45, 2], [1, 0]]) + stars
  v += `<g><animateTransform attributeName="transform" type="translate" values="0 0;24 0;0 0" ${loop(60)}/>${halftone(k => e(-128, 186, 46 * k, 13 * k, 'f-glass'), [[1.3, 4], [1.12, 3], [1, 2]])}</g>`
  v += sleigh
  const hill = (d: string, cls: string) => dotted(0, `<path d="M${GX} ${GY + GH}${d}V${GY + GH}Z" class="${cls}"/>`)
  v += r(GX, GY + 176, GW, GH - 176, 'f-hill')
  v += hill(`V${GY + 160}Q-170 ${GY + 138} -136 ${GY + 152}T-72 ${GY + 146}T${GX + GW} ${GY + 156}`, 'f-snowHill')
  // A pine, its boughs dusted with snow.
  const fir = (x: number, y: number, k: number) =>
    dotted(0, `<path d="M${x} ${y - 42 * k}l${11 * k} ${18 * k}h${-4 * k}l${9 * k} ${18 * k}h${-32 * k}l${9 * k} ${-18 * k}h${-4 * k}z" class="f-tree"/>`) +
    dotted(1, `<path d="M${x} ${y - 42 * k}l${6 * k} ${10 * k}h${-12 * k}zM${x - 10 * k} ${y - 12 * k}h${14 * k}l${-3 * k} ${5 * k}h${-14 * k}z" class="f-snow"/>`)
  v += fir(-186, GY + 178, 0.9) + fir(-160, GY + 172, 0.62) + fir(-50, GY + 176, 0.8)
  // A cabin with its window lit and smoke from the chimney.
  const kx = -126
  const ky = GY + 162
  v += dotted(0, r(kx, ky, 42, 24, 'f-box')) + dotted(0, r(kx + 30, ky - 24, 6, 14, 'f-box'))
  v += dotted(0, `<path d="M${kx - 8} ${ky + 2}L${kx + 21} ${ky - 20}L${kx + 50} ${ky + 2}Z" class="f-snow"/>`)
  v += c(kx + 13, ky + 12, 13, '', 'fill="url(#gBulb)" opacity=".8"') + r(kx + 9, ky + 8, 8, 8, 'f-bulb') + r(kx + 25, ky + 8, 8, 8, 'f-bulb')
  v += drift(dline(`M${kx + 33} ${ky - 28}q5 -6 0 -12q-5 -6 0 -12`, 's-puff', 2.2), 5, -14, 4, 0, true)
  v += hill(`V${GY + 190}Q-160 ${GY + 172} -112 ${GY + 188}T${GX + GW} ${GY + 180}`, 'f-snowHill2')
  v += fir(-72, GY + 206, 1)
  // Each layer falls a tile's height and sways a little as it does.
  const fall = (id: string, h: number, secs: number, sway: number, op: number) =>
    `<g><animateTransform attributeName="transform" type="translate" values="0 0;${sway} 0;0 0;${-sway} 0;0 0" ${loop(secs * 1.5)}/>` +
    drift(`<rect x="${GX - 12}" y="${GY - h}" width="${GW + 24}" height="${GH + h}" fill="url(#${id})" opacity="${op}"/>`, 0, h, secs) +
    '</g>'
  v += fall('snow-far', FAR, 13, 3, 0.6) + fall('snow-mid', MID, 9, 5, 0.85) + fall('snow-near', NEAR, 7, 8, 1)
  // Snow banked on the ledge and at the crossbar, and frost in the corners.
  const bank = (y: number, rise: number) =>
    dotted(0, `<path d="M${GX} ${y}v${-rise}Q${GX + 30} ${y - rise * 0.4} ${GX + 66} ${y - rise * 0.5}T${GX + 120} ${y - rise * 0.4}T${GX + GW} ${y - rise}V${y}Z" class="f-snow"/>`)
  v += bank(GY + GH, 20) + bank(GY + GH / 2, 10)
  const frost = (x: number, y: number) => dotted(3, c(x, y, 26, 'f-snow')) + dotted(4, c(x, y, 40, 'f-snow'))
  const drops = frost(GX, GY) + frost(GX + GW, GY) + frost(GX + GW, GY + GH)
  return `<g clip-path="url(#glass)">${v}${drops}</g>`
}

// The window's frame, sill and a little tree on it, and the curtains.
function windowFrame() {
  let o = dotted(0, `<path d="M${GX - 12} ${GY - 12}h${GW + 24}v${GH + 24}h-${GW + 24}z M${GX} ${GY}v${GH}h${GW}v-${GH}z" fill-rule="evenodd" class="f-frame"/>`)
  o += dline(`M${GX + GW / 2} ${GY + 3}v${GH - 6}M${GX + 3} ${GY + GH / 2}h${GW - 6}`, 's-frame', 4.4)
  // The sill, and the shade under it.
  o += dotted(0, r(GX - 24, GY + GH + 12, GW + 48, 12, 'f-frame')) + dotted(3, r(GX - 18, GY + GH + 24, GW + 36, 12, 'f-frame'))
  // A little tree in a pot at one end.
  const base = GY + GH + 12
  const tx = GX + 24
  o += dotted(0, `<path d="M${tx} ${base - 64}l15 24h-6l13 26h-44l13 -26h-6z" class="f-pine"/>`) + dotted(1, `<path d="M${tx + 2} ${base - 60}l13 20h-6l13 26h-14z" class="f-pineDark"/>`)
  const balls: [number, number, string][] = [[-9, -20, 'f-red'], [8, -18, 'f-gold'], [-3, -34, 'f-gold'], [7, -40, 'f-red'], [-1, -24, 'f-bulb']]
  o += balls.map(([dx, dy, cls], i) => blink(c(tx + dx, base + dy, 2.8, cls), '1;.45', 3, -i * 0.75)).join('')
  o += dotted(4, c(tx, base - 67, 14, 'f-gold')) + c(tx, base - 67, 4, 'f-gold')
  o += dotted(0, `<path d="M${tx - 13} ${base - 14}h26l-4 14h-18z" class="f-red"/>`)
  // The rod and two curtains gathered with ties.
  o += dline(`M${GX - 54} 92H-6`, 's-frame', 5) + dotted(0, c(GX - 58, 92, 6, 'f-frame'))
  // Each curtain: mid dots for the cloth, full dots down its folds.
  const curtain = (d: string, folds: string, tie: string) =>
    dotted(2, `<path d="${d}" class="f-curtain"/>`) +
    dotted(0, `<path d="${folds}" class="s-curtainDark" stroke-width="10" fill="none" stroke-linecap="round"/>`) +
    dotted(0, tie)
  const lx = GX - 4
  o += curtain(
    `M${lx - 46} 96H${lx + 6}Q${lx - 2} 216 ${lx - 18} 262Q${lx - 6} 316 ${lx - 12} 380H${lx - 46}Z`,
    `M${lx - 34} 100Q${lx - 34} 216 ${lx - 28} 260M${lx - 34} 274Q${lx - 36} 324 ${lx - 34} 374`,
    r(lx - 44, 256, 30, 12, 'f-tie'),
  )
  const rx = GX + GW + 4
  o += curtain(
    `M${rx - 6} 96H0V380H${rx + 12}Q${rx + 18} 316 ${rx + 24} 262Q${rx + 8} 216 ${rx - 6} 96Z`,
    `M${rx + 14} 100Q${rx + 14} 212 ${rx + 20} 260M${rx + 20} 274Q${rx + 22} 324 ${rx + 20} 374`,
    r(rx + 8, 256, 28, 12, 'f-tie'),
  )
  o += boughs(GX - 46, -14, 92, 9, 72) + bow(GX + GW / 2, 100, 0.8)
  return o
}

// Along the window's sill: boughs, with a bow in the middle.
function sillBoughs() {
  const y = GY + GH + 24
  return boughs(GX - 18, GX + GW + 18, y, 8, 51) + bow(GX + GW / 2, y + 8, 0.9)
}

// Above Clawd: a shelf with two candles and a teapot letting off steam.
function candleShelf() {
  const y = 0
  let o = dotted(0, r(-226, y, 190, 8, 'f-box')) + dline(`M-212 ${y + 10}l10 14M-50 ${y + 10}l-10 14`, 's-box', 3.6)
  const candle = (x: number, h: number, delay: number) =>
    dotted(0, r(x, y - h, 14, h, 'f-wax')) +
    dotted(3, r(x - 3, y - h, 20, 4, 'f-wax')) +
    dotted(4, c(x + 7, y - h - 10, 16, 'f-flame')) +
    pulse(dotted(0, `<path d="M${x + 7} ${y - h - 18}q-5 8 0 12q5 -4 0 -12z" class="f-flame"/>`), '1 1;1 .8;1 1.15', x + 7, y - h - 6, 1, delay)
  o += candle(-208, 30, 0) + candle(-186, 20, -0.33)
  o += boughs(-222, -40, y + 5, 6, 46) + stocking(-228, y + 14, 'f-red', 'f-redDark') + stocking(-62, y + 14, 'f-pine', 'f-pineDark')
  // The teapot.
  const tx = -108
  o += dline(`M${tx - 18} ${y - 16}L${tx - 34} ${y - 30}`, 's-sleeveB', 5) + dline(`M${tx + 16} ${y - 26}q14 6 0 20`, 's-sleeveB', 4)
  o += halftone(k => e(tx, y - 16, 20 * k, 15 * k, 'f-sleeveB'), [[1.15, 3], [1, 0]])
  o += dotted(1, e(tx, y - 31, 9, 4, 'f-sleeveB')) + dotted(0, c(tx, y - 37, 3.5, 'f-label'))
  o += [0, 1].map(i => drift(dline(`M${tx - 36} ${y - 36}q-5 -7 0 -13q5 -7 0 -13`, 's-puff', 2.4), 0, -18, 2.5, -i * 1.25, true)).join('')
  return o
}

// The right margin's inner side, which shows as the margin widens, centered
// between the window and the conversation: a wall clock, its hands moving,
// over the tree.
const IX = -380
// A hand's sixty steps around the dial.
const TICKS = Array.from({ length: 60 }, (_, i) => i * 6)
function clock() {
  const x = IX
  const y = 178
  let o = dotted(2, c(x, y, 46, 'f-mat'))
  // A wreath for its rim, with berries and a bow.
  o += dotted(1, `<circle cx="${x}" cy="${y}" r="57" fill="none" class="s-pineDark" stroke-width="22"/>`) + dotted(0, `<circle cx="${x}" cy="${y}" r="55" fill="none" class="s-pine" stroke-width="13"/>`)
  const sprigs = beads()
  const berries = beads()
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2
    const rad = i % 2 ? 61 : 51
    const px = Math.round(x + Math.sin(a) * rad)
    const py = Math.round(y - Math.cos(a) * rad)
    if (i % 3 === 1) berries.add(i % 2 ? 'f-red' : 'f-gold', px, py, 3.4)
    else sprigs.add('f-pine2', px, py, 5)
  }
  o += dotted(1, sprigs.svg()) + berries.svg()
  o += bow(x, y + 58, 1.1)
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2
    o += c(Math.round(x + Math.sin(a) * 34), Math.round(y - Math.cos(a) * 34), h % 3 ? 1.8 : 3, 'f-frame')
  }
  const hand = (len: number, deg: number, period: number, cls: string, width: number) =>
    `<g transform="translate(${x} ${y}) rotate(${deg})">${turn(dline(`M0 0V${-len}`, cls, width), TICKS, 0, 0, period, true)}</g>`
  o += hand(22, 300, 43200, 's-frame', 4.6) + hand(32, 60, 3600, 's-frame', 4)
  o += `<g transform="translate(${x} ${y})">${turn('<path d="M0 6V-38" class="s-flame" stroke-width="1.6"/>', TICKS, 0, 0, 60, true)}</g>` + c(x, y, 3.5, 'f-flame')
  return o
}

// The Christmas tree under the clock, standing behind the desk: five tiers of
// boughs, each lighter on its left and in shade on its right, beads and lights
// that twinkle, baubles, and a star on top. Each tier is [top, bottom, half].
const TREE: [number, number, number][] = [
  [-200, -88, 92],
  [-252, -142, 78],
  [-300, -194, 63],
  [-346, -246, 48],
  [-388, -300, 32],
]
function christmasTree() {
  // The lower edge droops between the boughs' points.
  const tier = (top: number, bot: number, half: number) => {
    const n = 4
    let d = `M0 ${top}L${half} ${bot}`
    for (let i = 0; i < n; i++) {
      const x1 = half - ((i + 1) * 2 * half) / n
      const xm = half - ((i + 0.5) * 2 * half) / n
      d += `Q${xm.toFixed(1)} ${bot + 16} ${x1.toFixed(1)} ${bot + (i === n - 1 ? 0 : 2)}`
    }
    return d + 'Z'
  }
  let o = dotted(0, r(-9, -92, 18, 40, 'f-box')) + dotted(0, '<path d="M-30 -80h60l-7 26h-46z" class="f-red"/>') + dotted(0, r(-33, -84, 66, 8, 'f-redDark'))
  for (const [top, bot, half] of TREE) {
    const shape = tier(top, bot, half)
    o += `<path d="${shape}" class="f-pineDark" opacity=".55"/>`
    o += dotted(0, `<path d="${shape}" class="f-pine"/>`)
    o += dotted(0, `<path d="M${half * 0.25} ${top + (bot - top) * 0.3}L${half} ${bot}Q${half * 0.75} ${bot + 14} ${half * 0.45} ${bot + 4}Z" class="f-pineDark"/>`)
    o += dotted(1, `<path d="M${-half * 0.4} ${top + (bot - top) * 0.42}L${-half * 0.92} ${bot + 2}L${-half * 0.5} ${bot}Z" class="f-pine2"/>`)
  }
  // Beads, swagged across each tier.
  for (const [top, bot, half] of TREE) {
    const y = bot - (bot - top) * 0.3
    const w = half * 0.68
    o += `<path d="M${-w} ${y}Q${-w * 0.2} ${y + 26} ${w} ${y - 6}" class="s-gold" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 6"/>`
  }
  // Baubles, each with a glint.
  const baubles: [number, number, string][] = [
    [-66, -98, 'f-red'], [-22, -92, 'f-sleeveB'], [26, -96, 'f-gold'], [68, -100, 'f-red'], [-44, -146, 'f-gold'], [4, -136, 'f-red'],
    [46, -152, 'f-sleeveB'], [-34, -200, 'f-red'], [20, -192, 'f-gold'], [-14, -246, 'f-sleeveB'], [26, -252, 'f-red'], [-8, -300, 'f-gold'],
  ]
  o += baubles.map(([x, y, cls]) => c(x, y, 6.4, cls) + c(x - 2, y - 2, 1.6, 'f-fur')).join('')
  // Lights, in three groups that twinkle in turn.
  const lights: [number, number][] = [
    [-48, -112], [-2, -110], [48, -116], [-60, -126], [22, -124], [-22, -158], [28, -166], [-50, -166], [2, -176],
    [-18, -216], [34, -214], [0, -228], [-26, -262], [10, -270], [0, -318], [-12, -338], [8, -352],
  ]
  const hues = ['fill:var(--bulb)', 'fill:#FF9CA6', 'fill:#BFD8FF']
  hues.forEach((hue, k) => {
    const group = lights
      .filter((_, i) => i % 3 === k)
      .map(([x, y]) => dotted(3, c(x, y, 10, '', `style="${hue}"`)) + c(x, y, 3, '', `style="${hue}"`))
      .join('')
    o += blink(group, '1;1;.35', 3, -k)
  })
  // The star.
  let star = ''
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const rad = i % 2 ? 10 : 24
    star += `${i ? 'L' : 'M'}${(Math.sin(a) * rad).toFixed(1)} ${(-398 - Math.cos(a) * rad).toFixed(1)}`
  }
  o += c(0, -398, 62, '', 'fill="url(#gBulb)" opacity=".7"') + dotted(4, c(0, -398, 34, 'f-bulb'))
  o += `<path d="${star}Z" class="f-gold" opacity=".5"/>` + dotted(0, `<path d="${star}Z" class="f-gold"/>`)
  return `<g transform="translate(${IX} 0)">${o}</g>`
}

// Presents on the desk under the tree.
function presents() {
  const box = (x: number, w: number, h: number, cls: string, ribbon: string, y = 0) =>
    dotted(0, r(x, y - h, w, h, cls)) +
    dotted(0, r(x + Math.round(w / 12) * 6 - 3, y - h, 6, h, ribbon)) +
    dotted(0, `<path d="M${x + w / 2} ${y - h}l-12 -10v10zM${x + w / 2} ${y - h}l12 -10v10z" class="${ribbon}"/>`)
  return (
    box(-474, 48, 42, 'f-red', 'f-gold') +
    box(-420, 36, 24, 'f-pine', 'f-fur') +
    box(-366, 42, 30, 'f-sleeveB', 'f-gold') +
    box(-318, 48, 36, 'f-fur', 'f-red') +
    box(-306, 30, 24, 'f-redDark', 'f-gold', -36)
  )
}

// The picture on the left wall, across from the window and the same size as
// its frame: Santa, a dot a pixel, under a moon with snow in the air. Now and
// then he winks.
const SANTA = [
  '.........RRRRRRR........',
  '.......RRRRRRRRRRR......',
  '......RrRRRRRRRRRRR.....',
  '.....RrRRRRRRRRRRRRDD...',
  '.....RrRRRRRRRRRRRRDDD..',
  '....RrRRRRRRRRRRRRRRDD..',
  '....RrRRRRRRRRRRRRRRDDD.',
  '....RrRRRRRRRRRRRRR.DDD.',
  '...WWWWWWWWWWWWWWWWW.WW.',
  '...WWWWWWWWWWWWWWWWWWWWW',
  '...FFFFFFFFFFFFFFFFFWWWF',
  '....WSSSSSSSSSSSSSSW.WF.',
  '....WSSWWWSSSSWWWSSW....',
  '...WWSSSSSSSSSSSSSSWW...',
  '...WWSSSKKSSSSKKSSSWW...',
  '...WWSSSKKSSSSKKSSSWW...',
  '...WWSCCSSSNNSSSCCSWW...',
  '...WWCCCCSNNNNSCCCCWW...',
  '...WWWCCWWWNNWWWCCWWW...',
  '...WWWWWWWWWWWWWWWWWW...',
  '...WWWFWWWWKKWWWWFWWW...',
  '...WWWWFFWWWWWWFFWWWW...',
  '....WWWWWWWWWWWWWWWW....',
  '..RRRWWWFWWWWWWFWWWRRR..',
  '.RRRRRWWWWFWWFWWWWRRRRD.',
  'RRRRRRRWWWWWWWWWWRRRRRDD',
  'RRRRRRRRWWWWWWWWRRRRRRDD',
  'RRRRRRRRRWWWWWWRRRRRRRDD',
  'RRRRRRRRRRRWWRRRRRRRRRDD',
]
const PX = 302
const PY = GY - 12
const PW = GW + 24
const PH = GH + 24
function santaPicture() {
  let o = dotted(0, `<path d="M${PX} ${PY}h${PW}v${PH}h-${PW}z M${PX + 12} ${PY + 12}v${PH - 24}h${PW - 24}v-${PH - 24}z" fill-rule="evenodd" class="f-gold"/>`)
  const aw = PW - 24
  const ah = PH - 24
  o += r(PX + 12, PY + 12, aw, ah, 'f-art')
  o += `<svg x="${PX + 12}" y="${PY + 12}" width="${aw}" height="${ah}">`
  o += dotted(3, r(0, 0, aw, ah, 'f-artDot'))
  o += halftone(k => c(138, 36, 15 * k, 'f-fur'), [[1.7, 3], [1, 0]])
  const flakes = beads()
  for (let i = 0; i < 22; i++) flakes.add('f-fur', Math.floor(nz(300 + i) * 28) * 6 + 3, Math.floor(nz(340 + i) * 28) * 6 + 3, i % 3 ? 1.5 : 2.3)
  o += flakes.svg()
  const sx = 12
  const sy = ah - SANTA.length * 6 - 4
  o += dotted(0, sprite(SANTA, { R: 'red', r: 'cheek', D: 'redDark', W: 'fur', F: 'furDark', S: 'skin', C: 'cheek', N: 'pot', K: 'ink' }, 6, sx, sy))
  // The wink: one eye shuts for a moment.
  const ex = sx + 14 * 6
  const ey = sy + 14 * 6
  o += `<g opacity="0"><animate attributeName="opacity" values="0;1;0" keyTimes="0;.9;.94" calcMode="discrete" ${loop(9)}/>${r(ex, ey, 12, 12, 'f-skin')}${dotted(0, r(ex - 6, ey + 6, 24, 6, 'f-ink'))}</g>`
  o += '</svg>'
  // A bough and a bow on top of the frame.
  return o + boughs(PX + 6, PX + PW - 6, PY + 2, 7, 60) + bow(PX + PW / 2, PY + 4, 0.9)
}

// Under the print, level with the shelf across the room: two record sleeves
// leaning on a shelf, and a few more lying flat.
function recordShelf() {
  const y = 0
  let o = dotted(0, r(PX + 4, y, PW - 8, 8, 'f-box')) + dline(`M${PX + 18} ${y + 10}l10 14M${PX + PW - 18} ${y + 10}l-10 14`, 's-box', 3.6)
  o += boughs(PX + 8, PX + PW - 8, y + 5, 6, 44)
  const sleeve = (x: number, deg: number, cls: string, disc: string) =>
    dotted(1, `<rect transform="rotate(${deg} ${x + 25} ${y})" x="${x}" y="${y - 50}" width="50" height="50" class="${cls}"/>`) +
    dotted(0, `<circle transform="rotate(${deg} ${x + 25} ${y})" cx="${x + 25}" cy="${y - 25}" r="13" class="${disc}"/>`)
  o += sleeve(PX + 18, -8, 'f-red', 'f-fur') + sleeve(PX + 64, 5, 'f-pine', 'f-gold')
  const fx = PX + PW - 60
  o += dotted(1, r(fx, y - 6, 48, 6, 'f-print') + r(fx + 3, y - 12, 44, 6, 'f-rad')) + dotted(0, r(fx - 2, y - 18, 46, 6, 'f-lamp'))
  return o
}

// Under the records, behind the desk: a brick fireplace with a fire burning,
// stockings on its mantel, and a snow globe and candles on top.
const FX = 300
function fireplace() {
  const top = -DESK - 132
  let o = dotted(0, r(FX + 12, top, 168, 132, 'f-pot'))
  let dark = ''
  for (let row = 0; row < 11; row++)
    for (let k = 0; k < 8; k++) {
      const x = FX + 12 + k * 24 - (row % 2 ? 12 : 0)
      if (x < FX + 12 || x + 24 > FX + 180 || nz(40 + row * 9 + k) > 0.42) continue
      dark += `M${x} ${top + row * 12}h18v12h-18z`
    }
  o += dotted(0, `<path d="${dark}" class="f-curtainDark"/>`)
  // The hearth, its fire, and the log.
  const hearth = `M${FX + 48} ${-DESK}v-78q0 -24 48 -24t48 24v78z`
  o += `<path d="${hearth}" class="f-vinyl"/>` + `<path d="${hearth}" fill="none" class="s-fur" stroke-width="3" stroke-dasharray="0 6" stroke-linecap="round"/>`
  const cx = FX + 96
  o += c(cx, -DESK - 26, 46, '', 'fill="url(#gWarm)"')
  const flame = (d: string, cls: string) => dotted(0, `<path transform="translate(${cx} ${-DESK - 6})" d="${d}" class="${cls}"/>`)
  const fireA =
    flame('M-32 0Q-38 -26 -24 -44Q-20 -28 -12 -32Q-12 -56 4 -74Q6 -48 16 -38Q22 -44 24 -54Q38 -26 30 0Z', 'f-red') +
    flame('M-22 0Q-26 -20 -16 -32Q-12 -20 -4 -26Q-2 -44 6 -52Q8 -34 14 -24Q20 -28 22 -34Q26 -16 20 0Z', 'f-flame') +
    flame('M-11 0Q-12 -16 -2 -18Q2 -30 6 -32Q8 -18 12 0Z', 'f-bulb')
  const fireB =
    flame('M-32 0Q-40 -22 -28 -54Q-20 -36 -14 -34Q-18 -52 -6 -68Q4 -50 12 -34Q22 -40 28 -42Q36 -22 30 0Z', 'f-red') +
    flame('M-22 0Q-28 -18 -20 -38Q-14 -22 -8 -26Q-10 -40 -2 -50Q6 -34 12 -22Q18 -24 22 -28Q26 -14 20 0Z', 'f-flame') +
    flame('M-11 0Q-14 -14 -6 -28Q0 -16 4 -20Q10 -14 12 0Z', 'f-bulb')
  o += blink(fireA, '1;0', 0.9) + blink(fireB, '0;1', 0.9)
  const spark = (x: number, delay: number) => drift(c(cx + x, -DESK - 44, 1.6, 'f-bulb'), x > 0 ? -8 : 8, -42, 2.4, delay, true)
  o += spark(-18, 0) + spark(6, -0.8) + spark(20, -1.6)
  o += dotted(0, `<rect x="${cx - 36}" y="${-DESK - 12}" width="72" height="12" rx="6" class="f-box"/>`)
  // The mantel.
  o += dotted(0, r(FX, top - 12, 192, 12, 'f-fur')) + boughs(FX + 6, FX + 186, top + 2, 7, 60) + bow(cx, top + 6, 0.8)
  o += stocking(FX + 14, top + 14, 'f-sleeveB', 'f-furDark') + stocking(FX + 148, top + 14, 'f-pine', 'f-pineDark')
  // A snow globe between two candles.
  const gy = top - 12
  const candle = (x: number, h: number, delay: number) =>
    dotted(0, r(x, gy - h, 12, h, 'f-red')) +
    dotted(4, c(x + 6, gy - h - 8, 14, 'f-flame')) +
    pulse(dotted(0, `<path d="M${x + 6} ${gy - h - 14}q-5 8 0 12q5 -4 0 -12z" class="f-flame"/>`), '1 1;1 .8;1 1.15', x + 6, gy - h - 2, 1, delay)
  o += candle(FX + 24, 18, 0) + candle(FX + 156, 18, -0.4)
  o += c(cx, gy - 22, 18, 'f-art') + dotted(3, c(cx, gy - 22, 18, 'f-glass'))
  o += dotted(0, `<path d="M${cx - 17} ${gy - 15}q17 -8 34 0q-5 11 -17 11t-17 -11z" class="f-snow"/><path d="M${cx} ${gy - 37}l9 22h-18z" class="f-pine"/>`)
  o += drift(c(cx - 9, gy - 34, 1.3, 'f-fur') + c(cx + 8, gy - 32, 1.3, 'f-fur') + c(cx - 2, gy - 37, 1.1, 'f-fur'), 2, 16, 3, 0, true) + c(cx - 7, gy - 29, 2, 'f-glass')
  return o + dotted(0, r(cx - 15, gy - 6, 30, 6, 'f-box'))
}

// A nutcracker standing guard by the fire.
const NUTCRACKER = [
  '..BBBB..',
  '..BBBB..',
  '..BGGB..',
  '..BBBB..',
  '.GGGGGG.',
  '..SSSS..',
  '..KSSK..',
  '..SCCS..',
  '..WWWW..',
  '...WW...',
  '.GRRRRG.',
  'RRRGGRRR',
  'RRRRRRRR',
  'R.RGGR.R',
  'R.RRRR.R',
  'S.GGGG.S',
  '..BBBB..',
  '..B..B..',
  '..B..B..',
  '.KK..KK.',
]

// On the desk's left: a gingerbread house with lit windows, and the nutcracker.
function deskLeft() {
  return gingerbread() + dotted(0, sprite(NUTCRACKER, { B: 'sleeveB', G: 'gold', S: 'skin', K: 'deskLine', C: 'cheek', W: 'fur', R: 'red' }, 6, 516, -120))
}

// A trailing vine: a dotted stem curving down with small leaves on alternate
// sides.
function vine(x: number, y: number, len: number, bend: number, seed: number) {
  const leaves = beads()
  for (let k = 10; k < len; k += 12) {
    const t = k / len
    const lx = x + Math.sin(t * Math.PI) * bend + (Math.floor(k / 12) % 2 ? 5 : -5)
    leaves.add(Math.floor(k / 12) % 3 === 1 ? 'f-leaf2' : 'f-leaf', Math.round(lx), y + k, nz(seed + k) > 0.5 ? 5.6 : 4.6)
  }
  for (let k = 22; k < len; k += 36) leaves.add('f-red', Math.round(x + Math.sin((k / len) * Math.PI) * bend), y + k, 3.4)
  return dline(`M${x} ${y}Q${x + bend * 2} ${y + len / 2} ${x} ${y + len}`, 's-leaf', 2.2) + dotted(0, leaves.svg())
}

// The left margin's outer side, which is the whole margin when the sidebar is
// closed: a pothos hanging from the ceiling, a guitar leaning on the wall
// behind the desk, and a gingerbread house on the desk. With the sidebar open they sit
// under it and show through its glass as soft color.
function hangingPlant() {
  const x = 150
  let o = dline(`M${x} 0V112M${x} 112L${x - 22} 152M${x} 112L${x + 22} 152M${x} 112L${x} 152`, 's-wire', 2.4)
  o += dotted(0, c(x, 110, 4, 'f-wire'))
  o += dotted(0, `<path d="M${x - 26} 150h52l-8 36h-36z" class="f-pot"/>`) + dotted(2, r(x - 24, 158, 48, 8, 'f-pot'))
  o += dotted(0, [[-16, 144, 9], [0, 140, 10], [16, 144, 9], [-8, 132, 7], [9, 131, 7]].map(([dx, y, rad]) => c(x + (dx as number), y as number, rad as number, 'f-leaf')).join(''))
  o += dotted(1, [[-22, 136, 6], [22, 137, 6], [0, 126, 6]].map(([dx, y, rad]) => c(x + (dx as number), y as number, rad as number, 'f-leaf2')).join(''))
  o += bow(x, 158, 0.8)
  const vines = vine(x - 24, 160, 150, -10, 11) + vine(x + 22, 162, 112, 9, 31) + vine(x - 6, 184, 74, 6, 51)
  return o + turn(vines, [-1.5, 1.5, -1.5], x, 160, 6)
}

// The guitar, leaning a little. The tilt is inside each masked group, so its
// dots stay on the grid.
function guitar() {
  const tilt = (inner: string) => `<g transform="translate(118 ${-DESK + 14}) rotate(-12) scale(.92)">${inner}</g>`
  const body = (k: number) =>
    `<g transform="translate(0 -84) scale(${k}) translate(0 84)"><ellipse cx="0" cy="-46" rx="46" ry="48" class="f-guitar"/><ellipse cx="0" cy="-124" rx="35" ry="36" class="f-guitar"/><rect x="-30" y="-100" width="60" height="30" class="f-guitar"/></g>`
  let o = dotted(3, tilt(body(1.07))) + dotted(0, tilt(body(1)))
  o += dotted(0, tilt('<circle cx="0" cy="-104" r="14" class="f-vinyl"/><rect x="-17" y="-52" width="34" height="8" class="f-vinyl"/>'))
  o += dotted(0, tilt('<rect x="-8" y="-330" width="16" height="196" class="f-box"/><rect x="-12" y="-374" width="24" height="44" rx="5" class="f-box"/>'))
  o += dotted(0, tilt([-366, -352, -338].map(y => `<circle cx="-16" cy="${y}" r="3.5" class="f-label"/><circle cx="16" cy="${y}" r="3.5" class="f-label"/>`).join('')))
  o += tilt(dline('M-4 -48V-330M4 -48V-330', 's-mat', 1.6))
  return o + tilt(bow(0, -318, 1.2))
}

// A gingerbread house on the desk, iced, its windows lit.
function gingerbread() {
  const x = 174
  let o = dotted(0, r(x + 54, -84, 12, 30, 'f-guitar')) + dotted(0, r(x + 52, -86, 16, 8, 'f-fur'))
  o += dotted(0, r(x + 12, -48, 66, 48, 'f-guitar') + `<path d="M${x + 12} -48L${x + 45} -84L${x + 78} -48Z" class="f-guitar"/>`)
  o += dotted(0, `<path d="M${x + 45} -90L${x + 90} -42L${x + 78} -42L${x + 45} -76L${x + 12} -42L${x} -42Z" class="f-fur"/>`)
  o += c(x + 45, -56, 14, '', 'fill="url(#gBulb)"') + c(x + 45, -56, 6, 'f-bulb')
  o += blink(r(x + 19, -36, 12, 12, 'f-bulb') + r(x + 59, -36, 12, 12, 'f-bulb'), '1;.8;1;.9', 3)
  o += `<path d="M${x + 19} -30h12M${x + 25} -36v12M${x + 59} -30h12M${x + 65} -36v12" class="s-fur" stroke-width="2"/>`
  o += dotted(0, `<path d="M${x + 36} 0v-22q9 -12 18 0v22z" class="f-red"/>`) + c(x + 50, -10, 1.6, 'f-gold')
  const gum: [number, number, string][] = [[10, -48, 'f-red'], [23, -62, 'f-pine2'], [67, -62, 'f-gold'], [80, -48, 'f-red'], [45, -88, 'f-red']]
  o += gum.map(([dx, dy, cls]) => c(x + dx, dy, 3.6, cls)).join('')
  // Candy canes either side, and snow at its feet.
  const stick = (cx: number, cls: string, dash: string) => `<path d="M${cx} 0v-18q0 -6 5 -6t5 6" class="${cls}" fill="none" stroke-width="4"${dash}/>`
  const cane = (cx: number) => stick(cx, 's-fur', '') + stick(cx, 's-red', ' stroke-dasharray="4 4"')
  o += cane(x + 2) + cane(x + 80)
  return o + dotted(0, `<path d="M${x - 6} 0q10 -10 24 -5h54q16 -6 24 5z" class="f-snow"/>`)
}

// A paper snowflake on a thread from the garland, turning a little.
function snowflake(x: number, y: number, rad: number, drop: number) {
  let d = ''
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const pt = (k: number, da = 0) => `${(x + Math.sin(a + da) * rad * k).toFixed(1)} ${(y - Math.cos(a + da) * rad * k).toFixed(1)}`
    d += `M${x} ${y}L${pt(1)}M${pt(0.86, 0.36)}L${pt(0.52)}L${pt(0.86, -0.36)}`
  }
  return (
    dline(`M${x} ${y - drop}V${y - rad - 4}`, 's-wire', 1.8) +
    turn(`<path d="${d}" class="s-rain" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 4.2"/>`, [-7, 7, -7], x, y, 9)
  )
}

// String lights along the top, a run from each side.
function stringLights() {
  const span = 560
  const lights = (dir: 1 | -1) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      pts.push([dir * -span + dir * t * span, 4 + Math.sin(t * Math.PI * 3) ** 2 * 20])
    }
    const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
    const colors = ['fill:var(--bulb)', 'fill:#F0616A', 'fill:#6CC48C']
    let bulbs = ''
    pts.forEach(([x, y], i) => {
      if (i === 0 || i === pts.length - 1) return
      const bx = Math.round(x)
      const by = Math.round(y) + 7
      bulbs += blink(dotted(3, c(bx, by, 11, '', `style="${colors[i % 3]}"`)) + c(bx, by, 3.4, '', `style="${colors[i % 3]}"`), '1;.4', 4, -(i % 3) * 1.33)
    })
    // Pine along the wire.
    const sprigs = beads()
    pts.forEach(([x, y], i) => {
      const q = pts[i + 1]
      if (!q) return
      for (let k = 0; k < 5; k++) sprigs.add((i + k) % 3 ? 'f-pine' : 'f-pine2', Math.round(x + ((q[0] - x) * k) / 5), Math.round(y + ((q[1] - y) * k) / 5), k % 2 ? 5 : 6.5)
    })
    return dline(d, 's-wire', 2.2) + dotted(1, sprigs.svg()) + bulbs
  }
  return at('100%', '44', lights(1)) + at('0', '44', lights(-1))
}

// The wall as a surface in a room: soft shadow gathers at each side, where
// the wall turns the corner, so it sits back between them.
function wallSurface() {
  const fade = (id: string) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" class="s-ao" stop-opacity=".6"/><stop offset=".45" class="s-ao" stop-opacity=".21"/><stop offset="1" class="s-ao" stop-opacity="0"/></linearGradient>`
  return (
    `<defs>${fade('aoLeft')}${fade('aoRight')}</defs>` +
    at('0', '0', r(0, 0, 170, 6000, '', 'fill="url(#aoLeft)"')) +
    at('100%', '0', `<g transform="scale(-1 1)">${r(0, 0, 170, 6000, '', 'fill="url(#aoRight)"')}</g>`)
  )
}

// The garland along the desk's front: one swag per drawer, hung at the seams
// with a bow, in plain dots.
function swagPattern() {
  const W = 240
  const pine = beads()
  const bulbs = beads()
  for (let x = 3; x < W; x += 6) {
    const y = 5 + Math.sin((x / W) * Math.PI) * 13
    const i = (x - 3) / 6
    pine.add(i % 3 ? 'f-pine' : 'f-pine2', x, y - 3, 2.7)
    pine.add(i % 3 === 1 ? 'f-pineDark' : 'f-pine', x, y + 3, 2.7)
    if (i % 6 === 4) bulbs.add(['f-red', 'f-gold', 'f-sleeveB'][((i - 4) / 6) % 3] as string, x, y + 3, 3.2)
  }
  let o = pine.svg() + bulbs.svg()
  for (const x of [0, W]) o += `<path d="M${x} 6l-13 -6v13zM${x} 6l13 -6v13zM${x - 2} 6l-7 18h6zM${x + 2} 6l7 18h-6z" class="f-red"/>` + c(x, 6.5, 3.4, 'f-redDark')
  const drawers = `<pattern id="desk-drawers" width="${W}" height="${SILL}" patternUnits="userSpaceOnUse">${r(5, 5, W - 10, SILL - 5, 'f-drawer')}</pattern>`
  return drawers + `<pattern id="swag-pine" width="${W}" height="36" patternUnits="userSpaceOnUse">${o}</pattern>`
}

// The desk along the bottom: a top the prompt box rests on, and a front of
// drawers under it, so the box always has something beneath it. Each drawer
// is a plain lighter front, shaded in small dots toward its bottom edge, with
// thin dark seams between them.
function desk() {
  return at(
    '0',
    '100%',
    r(0, -DESK, 6000, DESK - SILL, 'f-deskTop') +
      dotted(4, r(0, -DESK + 6, 6000, 18, 'f-deskDot')) +
      dotted(2, r(0, -SILL - 9, 6000, 9, 'f-deskDot')) +
      dline(`M3 ${-DESK + 3}H6000`, 's-deskDot', 3.6) +
      r(0, -SILL, 6000, SILL, 'f-deskFront') +
      `<g transform="translate(0 ${-SILL})"><rect width="6000" height="${SILL}" fill="url(#desk-drawers)"/></g>` +
      dotted(3, r(0, -12, 6000, 12, 'f-deskLine')) +
      `<g transform="translate(0 ${-SILL - 6})"><rect width="6000" height="36" fill="url(#swag-pine)"/></g>`,
  )
}

// What the corner shows: what Clawd is doing, and how much of the session
// (five-hour) limit is used, rounded down to 0, 70, 80, 90 or 100.
export type Level = 0 | 70 | 80 | 90 | 100
export type Mood = { activity: Activity; level: Level }

export function levelOf(percent: number | undefined): Level {
  if (percent === undefined || !Number.isFinite(percent)) return 0
  if (percent >= 100) return 100
  if (percent >= 90) return 90
  if (percent >= 80) return 80
  if (percent >= 70) return 70
  return 0
}

// A run of pixels in a fixed color, or in one of the palette's (`f-` classes).
const p = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${fill.startsWith('f-') ? `class="${fill}"` : `fill="${fill}"`}/>`

// Pixel letters for his dozing: a small z (3 wide) and a big one (4 wide).
const zee = (x: number, y: number, n: number, fill: string) => {
  let o = p(x, y, n, 1, fill) + p(x, y + n - 1, n, 1, fill)
  for (let i = 1; i < n - 1; i++) o += p(x + n - 1 - i, y + i, 1, 1, fill)
  return o
}

// Three z's rising from his hat and fading, one after another. Each starts
// partway through its loop (a negative begin), so none waits in place,
// still and fully shown, for its turn when he falls asleep.
function snores() {
  const ink = 'f-puff'
  return [0, 1, 2]
    .map(i => drift(zee(23 + i, -9 - i, i === 2 ? 4 : 3, ink), 4, -7, 4.5, -i * 1.5, true))
    .join('')
}

// A pixel exclamation mark: a bar two dots wide and a dot under it.
const bang = (x: number, y: number, fill: string) => p(x, y, 2, 5, fill) + p(x, y + 6, 2, 2, fill)

// Over his head as the session limit fills: one yellow mark at 70 %, an
// orange one at 80 %, two red ones that pulse at 90 %, three at 100 %.
const ALERT: Record<Exclude<Level, 0>, { n: number; fill: string; pulse: boolean }> = {
  70: { n: 1, fill: '#E8C34A', pulse: false },
  80: { n: 1, fill: '#EE8A34', pulse: false },
  90: { n: 2, fill: '#E0444B', pulse: true },
  100: { n: 3, fill: '#E0444B', pulse: true },
}

function alert(level: Level) {
  if (level === 0) return ''
  const { n, fill, pulse } = ALERT[level]
  const x0 = 13 - (n * 4 - 2) / 2
  let marks = ''
  for (let i = 0; i < n; i++) marks += bang(x0 + i * 4, -19, fill)
  // A small bob; at 90 % and up a slow pulse too (well under three a second).
  const bob = `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1;0 0" dur="1.8s" repeatCount="indefinite"/>${marks}</g>`
  return pulse ? `<g><animate attributeName="opacity" values="1;.45;1" dur="1.4s" repeatCount="indefinite"/>${bob}</g>` : bob
}

// The row his scarf starts on: above it is his head, which nods while he sleeps.
const HEAD_CUT = 8

// Clawd at the desk, one dot per pixel, turned a little toward you. Typing,
// the laptop's screen lights his face; asleep, the light dims and his head nods slowly.
// His mug steams either way.
function corner(mood: Mood) {
  const sheet = clawdSheet(mood.activity)
  const H = sheet.height
  const isAsleep = mood.activity === 'sleeping'
  const glow = `<g mask="url(#c3)" opacity="${mood.activity === 'typing' ? '.7' : isAsleep ? '.18' : '.4'}">${c(10.5, 7, 9, '', 'fill="#8FA8FF"')}</g>`
  // The laptop's lid, seen from behind: gray with a white square logo in its
  // middle, and the base under it, printed in dots like the rest of the room
  // and the same in every mood.
  const laptop = `<g mask="url(#c0)">${p(5, 10, 12, 6, '#9CA2B2') + p(10, 12, 2, 2, '#FFFFFF') + p(3, 16, 16, 1, '#6A6F80')}</g>`
  // Nothing of him or the screen's glow is drawn where the laptop is: under
  // its dots, their soft edges would show a rim of his orange and the glow's
  // blue, so only the wall shows between the laptop's dots.
  const besideLaptop = '<clipPath id="cz-lap"><path clip-rule="evenodd" d="M-40 -40h110v80h-110zM5 10h12v6h-12zM3 16h16v1h-16z"/></clipPath>'
  const steam = [0, 1].map(i => drift(p(28 + i, H - 9, 1, 1, 'f-puff') + p(29 - i, H - 11, 1, 1, 'f-puff'), 1, -6, 2, -i, true)).join('')
  // A red mug of cocoa with a candy cane in it.
  const CANE: [number, number][] = [[32, H - 8], [32, H - 9], [32, H - 10], [32, H - 11], [31, H - 12], [30, H - 11]]
  const cane = CANE.map(([x, y], i) => p(x, y, 1, 1, i % 2 ? '#F8F2E8' : '#E0444B')).join('')
  const mug = cane + p(27, H - 7, 6, 6, '#C7353F') + p(27, H - 5, 6, 1, '#F8F2E8') + p(27, H - 3, 6, 1, '#F8F2E8') + p(27, H - 7, 6, 1, '#6B4630') + p(33, H - 5, 1, 2, '#C7353F')
  // Him and his outfit, apart from the desk things.
  const him = `<g mask="url(#c0)">${sheet.body}${christmasOutfit()}</g>`
  // Asleep, his head and hat nod slowly while the rest of him stays put: he
  // is drawn twice, cut at the scarf (row HEAD_CUT), and only the top half
  // moves. It moves a whole pixel at a time, so its dots stay on the grid.
  const body = isAsleep
    ? `<clipPath id="cz-top"><rect x="-40" y="-40" width="110" height="${40 + HEAD_CUT}"/></clipPath>` +
      `<clipPath id="cz-low"><rect x="-40" y="${HEAD_CUT}" width="110" height="40"/></clipPath>` +
      `<g clip-path="url(#cz-low)">${him}</g>` +
      `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 1" calcMode="discrete" dur="4s" repeatCount="indefinite"/><g clip-path="url(#cz-top)">${him}</g></g>`
    : him
  const over = `<g mask="url(#c0)">${isAsleep ? snores() : ''}${alert(mood.level)}</g>`
  return (
    `<svg x="100%" y="100%" width="1" height="1" overflow="visible"><g class="corner" transform="translate(${-(214 + PAD)} -47) scale(6)"><g transform="translate(0 ${-H})">` +
    `<defs>${besideLaptop}</defs>` +
    `<g clip-path="url(#cz-lap)">${glow}${body}</g>` +
    laptop +
    `<g mask="url(#c0)">${mug}${steam}</g>` +
    over +
    '</g></g></svg>'
  )
}

// The room around Clawd never changes, so it is built once; his corner is
// built for each mood and kept.
let ROOM: string | undefined
const SCENES = new Map<string, string>()

function room(): string {
  if (ROOM) return ROOM
  let o = ''

  // Color first: the wall, cool light from the window, a rose glow, warmth
  // rising from the desk, and the paper's own fine dots.
  o += '<rect width="100%" height="100%" fill="url(#wall)"/>'
  o += '<rect width="100%" height="100%" fill="url(#gCool)" class="o-cool"/>'
  o += '<rect width="100%" height="100%" fill="url(#gRose)" class="o-rose"/>'
  o += '<rect width="100%" height="100%" fill="url(#gFloor)" class="o-floor"/>'
  o += '<rect width="100%" height="100%" fill="url(#tex)" class="o-tex"/>'
  o += wallSurface()
  // Shade on the wall above the desk, in dots that grow toward it.
  o += at('0', '100%', dotted(4, r(0, -DESK - 132, 6000, 60, 'f-shade')) + dotted(3, r(0, -DESK - 72, 6000, 72, 'f-shade')))
  // The fire's warmth and the tree's on the wall, one each side.
  o += at('0', '100%', `<circle cx="${FX + 96}" cy="-130" r="260" fill="url(#gWarm)" class="o-warm"/>`)
  o += at('100%', '100%', `<circle cx="${IX}" cy="-230" r="270" fill="url(#gWarm)" class="o-warm" opacity=".8"/>`)

  // Right: the window, the clock, the shelf over Clawd, and the
  // tree. Left: the hanging pothos and guitar, Santa, the records.
  o += at('100%', '0', `<g transform="translate(${-PAD} 0)">${windowView() + windowFrame() + sillBoughs()}</g>${clock()}`)
  o += at('100%', SHELF_AT, `<g transform="translate(${-PAD} 0)">${candleShelf()}</g>`)
  o += at('100%', '100%', christmasTree())
  o += hangingPlant()
  o += at('0', '100%', guitar())
  o += santaPicture()
  o += at('0', SHELF_AT, recordShelf())
  o += at('0', '100%', fireplace())
  o += snowflake(246, 132, 20, 84) + snowflake(534, 168, 26, 116) + at('100%', '0', snowflake(-500, 150, 24, 100))
  o += stringLights()

  // The desk, with a gingerbread house and a nutcracker on its left, presents
  // under the tree, and Clawd on its right.
  o += desk()
  o += at('0', '100%', `<g transform="translate(0 ${-DESK + 18})">${deskLeft()}</g>`)
  o += at('100%', '100%', `<g transform="translate(0 ${-DESK + 18})">${presents()}</g>`)
  // defs() comes after the drawing above, which registers the dot patterns it uses.
  ROOM = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><style>${BASE_STYLE}</style>${defs()}${o}`
  return ROOM
}

export function sceneSvg(mood: Mood = { activity: 'typing', level: 0 }): string {
  const key = `${mood.activity}|${mood.level}`
  const hit = SCENES.get(key)
  if (hit) return hit
  const scene = `${room()}${corner(mood)}</svg>`
  SCENES.set(key, scene)
  return scene
}

export function sceneAlt(mood: Mood): string {
  const doing =
    mood.activity === 'typing' ? 'typing on a laptop at his desk' : mood.activity === 'waiting' ? 'at his desk, looking up from his laptop' : 'dozing at his desk beside his laptop'
  const limit = mood.level === 0 ? '' : `, with ${ALERT[mood.level].n === 1 ? 'an exclamation mark' : `${ALERT[mood.level].n} exclamation marks`} over his head: the session limit is ${mood.level === 100 ? 'used up' : `past ${mood.level} %`}`
  return `Clawd in a Santa hat and a scarf, ${doing}${limit}, in a room dressed for Christmas: a lit tree with presents, a burning fireplace, a picture of Santa, and snow falling outside the window`
}
