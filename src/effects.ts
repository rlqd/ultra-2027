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
      for (let j = 0; j < 6; j++)
        r(x - 13 + j * 5, b - 3, 3, 2, Math.floor(t * 7) % 6 === j ? 'white' : '#25e597')
    }
    if (hover === i) {
      c.strokeStyle = '#ffdc74'
      c.lineWidth = 1
      c.strokeRect(x - w / 2 - 2, b - h - 2, w + 4, h + 3)
    }
    r(x - 8, b - 12, 11, 6, down ? '#e73838' : '#3bee9f')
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
    if (found[i]) return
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
export function fireworks(c: CanvasRenderingContext2D, t: number, w: number, h: number) {
  for (let i = 1; i <= 9; i++) {
    const u = (t * 0.56 + i / 9) % 1,
      x = w * ((i * 0.732) % 1),
      y = h * (0.08 + ((i * 0.381) % 0.67))
    c.globalAlpha = Math.min(1, 3 * (1 - u))
    for (let j = 0; j < 46; j++) {
      const a = j * 2.4,
        d = Math.sqrt(u) * (55 + (j % 4) * 24)
      c.fillStyle = ['#ffb91f', '#ff588b', '#51fbea', '#c89aff'][i % 4]!
      c.fillRect(Math.round(x + Math.sin(a) * d), Math.round(y + Math.cos(a) * d + 70 * u * u), 4, 4)
    }
  }
  c.globalAlpha = 1
}
