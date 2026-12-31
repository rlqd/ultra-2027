import { machines, loot, chests } from './art'
export function tool(i: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 24
  const c = canvas.getContext('2d')!
  const draw = (color: string, ...parts: number[][]) =>
    parts.forEach(([x = 0, y = 0, w = 1, h = 1]) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    })
  const dark = '#131727',
    silver = '#b1c9da',
    white = '#efffff'
  for (let j = 0; j < 14; j++) draw(dark, [2 + j, 17 - j, 5, 5])
  for (let j = 0; j < 14; j++) {
    draw([silver, '#da7c31', '#afc4d5', '#cb7034', silver, '#fb4a43'][i]!, [3 + j, 18 - j, 3, 3])
    draw('#ffffff80', [3 + j, 18 - j, 2, 1])
  }
  if (i === 0) {
    draw(dark, [12, 4, 10, 8], [14, 2, 4, 3], [19, 7, 4, 3])
    draw(silver, [13, 5, 8, 6], [15, 3, 2, 3], [20, 8, 2, 2])
    draw(dark, [17, 3, 6, 4], [18, 6, 4, 2], [4, 19])
    draw(white, [14, 5, 2, 3], [16, 3, 1, 2])
  } else if (i === 1 || i === 3) {
    for (let j = 0; j < 9; j++) draw(dark, [9 + j, 1 + j, 6, 6])
    for (let j = 0; j < 9; j++) {
      draw(i === 1 ? silver : '#da9449', [10 + j, 2 + j, 4, 4])
      draw(i === 1 ? white : '#ffdb79', [11 + j, 2 + j, 3, 1])
    }
    if (i === 3) draw('#86492a', [11, 4, 2, 3], [17, 10, 2, 3])
  } else if (i === 5) {
    draw(dark, [15, 1, 7, 4], [19, 3, 4, 6], [1, 15, 5, 6])
    draw('#abbecd', [16, 2, 5, 2], [20, 3, 2, 5], [2, 16, 2, 4])
    draw(white, [16, 2, 4, 1], [21, 5, 1, 2])
  } else {
    for (let j = 0; j < 8; j++) draw(dark, [1 + j, 15 - j, 7, 7])
    for (let j = 0; j < 8; j++) {
      draw(i === 2 ? '#ec4435' : '#3b92ec', [2 + j, 16 - j, 5, 5])
      draw('#ffffff94', [2 + j, 16 - j, 2, 2])
    }
    draw(dark, [19, 2, 3, 3])
    draw(silver, [19, 3, 2, 2])
    if (i === 4) {
      draw('#ffae34', [13, 7, 4, 4])
      draw('#ff6a27', [19, 3, 2, 2])
    } else {
      draw(dark, [17, 2, 5, 4])
      draw(silver, [18, 3, 3, 2])
      draw('#ffae34', [10, 11, 3, 3])
    }
  }
  return canvas
}
export const sprites = Array.from({ length: 6 }, (_, i) => tool(i))
export function animate(
  c: CanvasRenderingContext2D,
  t: number,
  found: boolean[],
  faults: number[][],
  hover: number,
  onlineSince: number[],
) {
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const ink = '#130f21'
  for (const x of [92, 127])
    for (let i = 0; i < 10; i++) {
      const u = (t * 0.28 + i / 10) % 1,
        s = 8 + Math.floor(16 * u)
      r(
        x - u * 43 + Math.sin(i * 73 + u * 7) * 4 - s / 2,
        (x === 92 ? 87 : 108) - u * 72 - s,
        s,
        s,
        'rgba(202,201,226,' + 0.39 * (1 - u) + ')',
      )
    }
  r(647, 87, 4, 4, Math.sin(t * 5) > 0 ? '#ff4853' : '#881e32')
  machines.forEach(([x, b, w, h], i) => {
    const down = !!faults[i]?.length
    if (i === 1 || i === 3) {
      const radius = i === 1 ? 17 : 9
      const cy = i === 1 ? 207 : 318
      for (const cx of i === 1 ? [x] : [x - 25, x, x + 25]) {
        for (let j = -radius; j <= radius; j++) {
          const half = Math.round(Math.sqrt(radius ** 2 - j * j))
          r(cx - half, cy + j, 2 * half + 1, 1, '#b3d0df')
          if (half >= 2) r(cx - half + 2, cy + j, 2 * half - 3, 1, '#142238')
        }
        for (let a = 0; a < 6; a++)
          for (let j = 2; j < radius - 2; j++) {
            const angle = (a * Math.PI) / 3 + j * 0.047 + (down ? 0 : t * 3)
            r(
              cx + Math.cos(angle) * j - 1,
              cy + Math.sin(angle) * j - 1,
              3,
              3,
              i === 1 ? '#55dbf4' : '#8595aa',
            )
          }
        r(cx - 3, cy - 3, 7, 7, ink)
        r(cx - 2, cy - 2, 5, 5, '#e39a33')
        r(cx - 1, cy - 1, 3, 3, '#ffdf77')
      }
    }
    if (i === 2 || i === 1)
      for (const a of i === 1 ? [-38, 38] : [-27, 0, 27]) {
        for (let j = 0; j < 4; j++)
          r(
            x + a + Math.sin(j * 34 + t) * 4,
            b - 24 - ((t * (down ? 3 : 12) + j * 9) % 24),
            2,
            2,
            '#daffffbd',
          )
      }
    if (i === 0)
      for (let j = 0; j < 7; j++) {
        const f = (t * 1.2 + j * 0.37) % 1
        r(x - 12 + j * 4, b - 20 - f * 10, 2, 3, '#ffeb60')
      }
    if (!down) {
      // A running machine powers its cabinet lights and sends a pulse down the bus.
      const age = t - onlineSince[i]!
      if (age < 1.2) {
        c.globalAlpha = Math.max(0, 1 - age / 1.2)
        for (let j = 0; j < 20; j++) {
          const a = j * 2.4,
            speed = 17 + (j % 4) * 9
          const sx = x + Math.cos(a) * (w / 2 + age * speed)
          const sy = b - h / 2 + Math.sin(a) * (h / 2 + age * speed) - age * 22 + age * age * 30
          r(sx, sy, 2, 2, j % 2 ? '#72ffca' : '#fff6ac')
        }
        c.globalAlpha = 1
      }
      if (i === 4)
        for (let n = 0; n < 6; n++) {
          const y = b - h + 6 + ((Math.floor(t * 18) + n * 4) % 20)
          r(x - 22 + n * 8, y, 3, 4, '#eafaff')
        }
      if (i === 0) {
        for (let j = 0; j < 3; j++) r(x - 23, b - h + 9 + j * 11, 46, 2, '#ffef8c')
      }
      for (const side of [-1, 1]) {
        const start = x + side * (w / 2 - 4)
        r(start - 2, b - h + 2, 5, 3, '#163834')
        r(start - 1, b - h + 2, 3, 2, '#65ffb4')
      }
      for (let j = 0; j < 6; j++)
        r(x - 13 + j * 5, b - 3, 3, 2, Math.floor(t * 7) % 6 === j ? 'white' : '#25e597')
    }
    if (hover === i) {
      c.strokeStyle = '#ffdc74'
      c.lineWidth = 1
      c.strokeRect(x - w / 2 - 2, b - h - 2, w + 4, h + 3)
    }
    r(x - 8, b - 12, 11, 6, down ? '#7f2633' : '#3bee9f')
    if (down) for (let j = 0; j < faults[i]!.length; j++) r(x - 7 + 4 * j, b - 11, 2, 4, '#ff675b')
    r(x + 5, b - 12, 3, 3, '#ffe589')
    const y = b - h - 10 + Math.round(Math.sin(t * 2 + i))
    if (!down) {
      for (let j = 0; j < 3; j++) r(x - 7 + j * 5, b - 11, 2, 4, '#157469')
      return
    }
    r(x - 10, y - 9, 20, 18, ink)
    r(x - 8, y - 11, 16, 22, ink)
    r(x - 4, y + 11, 8, 2, ink)
    r(x - 2, y + 13, 4, 2, ink)
    r(x - 8, y - 8, 16, 16, '#ae202e')
    r(x - 7, y - 9, 14, 16, '#ff4340')
    r(x - 8, y - 7, 16, 12, '#ff4340')
    r(x - 7, y - 9, 14, 1, '#ff9e74')
    r(x - 2, y - 6, 4, 8, 'white')
    r(x - 2, y + 4, 4, 3, 'white')
  })
  loot.forEach(([x, b], i) => {
    if (found[i]) {
      if (chests.includes(i)) {
        // Leave the lid open so explored rooms stay recognizable.
        r(x - 12, b - 20, 24, 20, ink)
        r(x - 10, b - 18, 20, 7, '#744126')
        r(x - 9, b - 17, 18, 5, '#34202a')
        r(x - 10, b - 6, 20, 4, '#834526')
        r(x - 10, b - 7, 20, 1, '#b97539')
        r(x - 2, b - 7, 4, 3, '#b4a276')
      }
      return
    }
    if (chests.includes(i)) {
      r(x - 12, b - 17, 24, 17, ink)
      r(x - 10, b - 15, 20, 13, '#99401d')
      r(x - 10, b - 15, 20, 4, '#ffb436')
      r(x - 9, b - 9, 18, 6, '#d97621')
      r(x - 11, b - 11, 22, 2, ink)
      r(x - 3, b - 12, 6, 7, ink)
      r(x - 2, b - 11, 4, 5, '#fff29a')
    } else c.drawImage(sprites[i]!, x - 12, b - 23)
    if (hover === 5 + i || Math.sin(t * 2 + i * 4) > 0.74) {
      r(x + 7, b - 26, 1, 7, '#fff8ab')
      r(x + 4, b - 23, 7, 1, '#fff8ab')
    }
  })
  for (let i = 1; i < 170; i++) {
    const x = (i * 173.23 + t * 5 + Math.sin(i + t) * 3) % 768,
      y = ((i * 361.19 + t * (7 + (i % 13))) % 600) - 345
    if (y < 130 || x < 60 || x > 707 || (x > 227 && x < 285) || (x > 482 && x < 542))
      r(x, y, i % 6 ? 1 : 2, i % 6 ? 1 : 2, '#ffffffbc')
  }
}
const shells = ['#ffb91f', '#ff588b', '#51fbea', '#c89aff', '#7ccaff']
export function fireworks(c: CanvasRenderingContext2D, t: number, w: number, h: number) {
  const pixel = Math.min(5, Math.max(2, Math.round(Math.min(w, h) / 190)))
  const size = Math.min(150, Math.min(w, h) * 0.23)
  for (let i = 0; i < 8; i++) {
    const phase = t * 0.43 + i / 8
    const cycle = Math.floor(phase)
    const u = phase - cycle
    const seed = i + cycle * 8
    const x = w * (0.07 + 0.86 * ((seed * 0.61803) % 1))
    const y = h * (0.09 + 0.61 * ((seed * 0.417) % 1))
    const color = shells[seed % shells.length]!
    // Rising rockets decelerate into the burst, leaving a short ember trail.
    if (u < 0.24) {
      for (let j = 0; j < 9; j++) {
        const v = 1 - u / 0.24 + j * 0.015
        c.fillStyle = j === 0 ? '#fffecf' : color
        c.globalAlpha = 1 - j / 9
        c.fillRect(Math.round(x + v * size * 0.17), Math.round(y + (h - y) * v * v), pixel, pixel * 2)
      }
      continue
    }
    const age = (u - 0.24) / 0.76
    const radius = size * (0.7 + (seed % 4) * 0.13)
    for (let j = 0; j < 40; j++) {
      const angle = j * 2.4 + seed
      const speed = radius * (j % 3 === 0 ? 0.55 : 1)
      const dx = Math.sin(angle) * speed,
        dy = Math.cos(angle) * speed
      for (let k = 0; k < 4; k++) {
        const v = age - k * 0.018
        if (v < 0) break
        const distance = 1 - Math.pow(1 - v, 3)
        c.globalAlpha = (1 - k * 0.24) * Math.min(1, (1 - age) * 2.5)
        c.fillStyle = k === 0 && (j % 5 === 0 || age < 0.1) ? '#fffad7' : color
        c.fillRect(
          Math.round(x + dx * distance),
          Math.round(y + dy * distance + radius * 0.65 * v * v),
          pixel,
          pixel,
        )
      }
    }
  }
  c.globalAlpha = 1
}
