// Clawd's Christmas outfit: a Santa hat and a striped scarf, in his own pixels
// (the sheet's coordinates, where his head spans x 5-20 and starts at y 1).
// He never moves his head, so the outfit is one still drawing laid over the
// sheet. The hat rises above the sheet, into negative y.

const RED = '#D8383F'
const RED_LIGHT = '#EA5A58'
const RED_DARK = '#A32631'
const FUR = '#F8F2E8'
const FUR_DARK = '#D5CBD0'
const GREEN = '#2F8F5C'
const GREEN_DARK = '#216B45'

const run = (x: number, y: number, w: number, fill: string, h = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`

// The cone, as [y, first x, last x]: it leans back and flops over on his far side.
const CONE: [number, number, number][] = [
  [-8, 13, 19],
  [-7, 11, 21],
  [-6, 10, 22],
  [-5, 9, 23],
  [-4, 8, 19],
  [-3, 7, 19],
  [-2, 6, 19],
  [-1, 6, 19],
]

function hat() {
  let o = ''
  for (const [y, x0, x1] of CONE) {
    o += run(x0, y, x1 - x0 + 1, RED)
    o += run(x0 + 1, y, 2, RED_LIGHT)
    o += run(x1 - 2, y, 3, RED_DARK)
  }
  // The fold's underside, and the tip hanging down to the pompom.
  o += run(20, -4, 4, RED_DARK) + run(22, -3, 2, RED_DARK)
  // The fur brim, over the top of his head.
  o += run(5, 0, 16, FUR) + run(4, 1, 18, FUR) + run(5, 2, 16, FUR_DARK)
  // The pompom.
  o += run(22, -3, 2, FUR) + run(21, -2, 4, FUR) + run(21, -1, 4, FUR) + run(22, 0, 2, FUR_DARK) + run(24, -1, 1, FUR_DARK)
  return o
}

function scarf() {
  let o = run(5, 8, 16, GREEN) + run(5, 9, 16, GREEN_DARK)
  for (const x of [6, 10, 14, 18]) o += run(x, 8, 1, FUR, 2)
  // The loose end, beside the laptop.
  o += run(17, 10, 3, GREEN, 4) + run(19, 10, 1, GREEN_DARK, 4) + run(17, 12, 3, FUR)
  return o
}

export const christmasOutfit = () => scarf() + hat()
