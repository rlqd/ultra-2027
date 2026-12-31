export const machines = [
  [144, 254, 74, 67],
  [384, 254, 100, 85],
  [622, 254, 84, 64],
  [217, 354, 78, 51],
  [548, 354, 78, 51],
] as const
export const loot = [
  [89, 254],
  [281, 354],
  [455, 238],
  [681, 254],
  [491, 354],
  [315, 195],
] as const
export const chests = [0, 2, 4]
const ink = '#10162a',
  frost = '#edffff',
  gold = '#ffbf42',
  iron = '#58687e',
  pale = '#a2b3bd'
const snowLine = 253
const soilLine = 260
let c: CanvasRenderingContext2D
let seed = 99
function rand(n: number) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
function r(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
}
function box(x: number, y: number, w: number, h: number, base = iron, light = pale, dark = '#2e394f') {
  r(x, y, w, h, ink)
  r(x + 1, y + 1, w - 2, h - 2, dark)
  r(x + 1, y + 1, w - 3, h - 3, light)
  r(x + 2, y + 2, w - 4, h - 4, base)
}
function glow(x: number, y: number, size: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, size)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - size, y - size, size * 2, size * 2)
}
function snow(x: number, y: number, w: number, maxDrip = 5) {
  r(x, y, w, 5, '#86bddd')
  r(x, y, w, 3, frost)
  for (let i = 0; i < w - 4; i += 4 + rand(12)) {
    r(x + i, y - 1, 4, 2, frost)
    r(x + i, y + 3, 2, Math.min(maxDrip, rand(6)), '#b2e5fc')
  }
}
function tree(x: number, y: number, h: number, far = false) {
  // Low boughs and trunks must never paint over the snow or soil.
  c.save()
  c.beginPath()
  c.rect(0, 0, 768, snowLine)
  c.clip()
  const k = h / 90
  r(x - 3 * k, y - h * 0.8, 6 * k, h * 0.8, '#252137')
  for (let i = 4; i >= 0; i--) {
    const top = y - h + i * 13 * k,
      wide = (10 + i * 3) * k
    for (let j = 0; j <= wide; j += 2) {
      const w = Math.ceil(j * 0.96 + k)
      r(x - w, top + j * 1.3, w * 2, 6, far ? '#304875' : '#10263a')
      if (!far) {
        r(x - w, top + j * 1.3, w + rand(w), 3, '#1c5260')
        r(x - w, top + j * 1.3, w * 0.65, 3, '#367782')
      }
    }
    if (!far) {
      for (let side of [-1, 1])
        for (let j = 0; j < wide; j += 3) {
          const b = top + j * 1.22,
            a = x + j * side - 2
          r(a, b, 5, 5 + rand(6), '#10354a')
          r(a, b - 2, 5, 4 + rand(4), side < 0 ? '#277378' : '#205063')
          r(a, b - 3, 5, 3 + rand(3), '#84bcdc')
          r(a, b - 3, 4, rand(3) + 1, '#defaff')
        }
      for (let j = 0; j < wide; j += 3) r(x - j * 0.4, top + j, 2 + rand(4), 2, '#499497')
    }
  }
  c.restore()
}
function sky() {
  const g = c.createLinearGradient(0, -16, 0, 218)
  ;['#122660', '#3458a5', '#748cd6', '#efa0ac', '#ffcf91'].forEach((v, i) => g.addColorStop(i / 4, v))
  c.fillStyle = g
  c.fillRect(0, -400, 768, 660)
  for (let i = 0; i < 320; i++) {
    const x = rand(768),
      y = rand(300) - 180
    r(x, y, 1, 1, '#ffffffae')
    if (i % 14 === 0) {
      r(x - 2, y, 5, 1, frost)
      r(x, y - 2, 1, 5, frost)
    }
  }
  glow(529, 85, 73, '#ffdb9988')
  r(514, 70, 31, 31, '#fffadb')
  r(517, 73, 25, 25, '#fff1bf')
  r(520, 88, 7, 6, '#ffdfae')
  for (let i = 0; i < 34; i++) {
    const x = rand(800) - 50,
      y = 76 + rand(90)
    for (let j = 0; j < 6; j++) r(x + rand(55), y + rand(5) * 2, rand(53), 2 + rand(3), '#ffd6c338')
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -50; x < 870; x += 66 + rand(74)) {
      const y = 100 + rand(46) + layer * 48
      for (let j = 0; j < 140; j += 3) {
        let w = j * 1.14 + rand(5)
        r(x - w, y + j, w * 2, 4, layer ? '#44568a' : '#747cba')
        r(x - w, y + j, w + Math.sin(j * 0.1) * j * 0.21, 4, layer ? '#586fa4' : '#abb4dd')
        if (j < 43) {
          r(x - w, y + j, w * 0.95, 4, j < 23 ? '#ffe4df' : '#cad5f0')
          r(x, y + j, w * 0.66, 4, '#a4b4de')
        }
      }
    }
  }
  for (let x = 0; x < 790; x += 6 + rand(7)) tree(x, 258, 34 + rand(54), true)
}
const rockSize = 16
const minerals = {
  copper: ['#20534d', '#4aa58b', '#95cfac', '#b66136', '#f3954a'],
  gold: ['#71452e', '#c08a36', '#ffce5c', '#d09d39', '#ffe897'],
  iron: ['#64453e', '#aa7460', '#d8a183', '#b68169', '#e8b49a'],
  turquoise: ['#215168', '#328aaa', '#72d9e4', '#47bcc8', '#9feff1'],
  red: ['#672532', '#b53d33', '#fc7755', '#ce4435', '#ff9774'],
} as const
type Ore = keyof typeof minerals
// Facets: x, y, width, height, secondary mineral. Each mask is reused whole.
const flecks = [
  [2, 2, 3, 2, false],
  [9, 1, 4, 2, true],
  [7, 3, 3, 2, true],
  [12, 6, 2, 3, false],
  [4, 7, 4, 3, false],
  [2, 9, 2, 2, false],
  [9, 11, 4, 2, true],
  [7, 13, 3, 2, true],
  [2, 13, 2, 1, false],
] as const
const seams = [
  [2, 2, 2, 1, true],
  [8, 2, 3, 1, false],
  [6, 3, 3, 2, false],
  [4, 5, 3, 2, false],
  [11, 5, 3, 2, true],
  [9, 7, 3, 2, true],
  [7, 9, 3, 2, true],
  [5, 11, 3, 2, true],
  [2, 13, 2, 1, false],
  [12, 12, 2, 2, false],
] as const
const nuggets = [
  [2, 3, 4, 3, true],
  [5, 2, 2, 2, true],
  [10, 2, 3, 2, false],
  [11, 4, 3, 2, false],
  [7, 7, 3, 2, false],
  [2, 10, 3, 2, false],
  [4, 12, 2, 2, false],
  [10, 11, 4, 3, true],
] as const
// Draw one repeatable stone face per mineral, with its inclusions confined to the tile.
function rock(x: number, y: number, ore?: Ore) {
  r(x, y, 16, 16, ore ? '#514f60' : '#343244')
  const tones = ore ? ['#464556', '#605d69', '#414152'] : ['#2c2a3b', '#3c394a', '#292838']
  for (const [a, b, w, h, tone] of [
    [0, 0, 7, 2, 1],
    [10, 1, 6, 2, 0],
    [3, 3, 5, 2, 0],
    [0, 5, 4, 2, 2],
    [8, 4, 6, 1, 1],
    [6, 7, 9, 2, 0],
    [1, 9, 7, 2, 1],
    [11, 10, 5, 2, 2],
    [0, 12, 5, 2, 0],
    [5, 13, 7, 2, 2],
    [9, 12, 4, 1, 1],
    [13, 14, 3, 2, 1],
    [1, 15, 3, 1, 2],
  ] as const)
    r(x + a, y + b, w, h, tones[tone]!)
  if (!ore) {
    const tone = (x * 31 + y * 19 + x * y) % 13
    if (tone < 4) r(x, y, 16, 16, '#13102524')
    else if (tone > 10) r(x, y, 16, 16, '#aa8e9e0c')
    return
  }
  const [dark, base, glint, accent, bright] = minerals[ore]
  // Every block of a vein uses the same facets, including the oxidised copper spots.
  const pattern = { copper: flecks, gold: nuggets, iron: flecks, turquoise: seams, red: nuggets }[ore]
  for (const [a, b, w, h, alt] of pattern) {
    r(x + a, y + b, w, h + 1, dark)
    r(x + a, y + b, w, h, alt ? accent : base)
    r(x + a, y + b, w - 1, 1, alt ? bright : glint)
  }
}
function ground() {
  r(0, 258, 768, 600, '#1e1c30')
  const veins: [number, number, Ore, string[]][] = [
    [1, 1, 'turquoise', ['..##', '###.', '.#..']],
    [5, 5, 'gold', ['.##..', '####.', '...##']],
    [12, 7, 'iron', ['.##', '##.']],
    [32, 6, 'copper', ['..###', '###..']],
    [40, 0, 'copper', ['.##..', '####.', '..###']],
    [41, 4, 'red', ['..##', '###.']],
    [20, 9, 'gold', ['..###', '###..']],
    [35, 9, 'turquoise', ['##..', '.###']],
  ]
  for (let y = 258; y < 650; y += rockSize)
    for (let x = 0; x < 768; x += rockSize) {
      if (y >= 290) {
        rock(x, y)
        continue
      }
      const soil = y === 258 || rand(4) !== 0
      if (!soil) {
        rock(x, y)
        continue
      }
      r(x, y, 16, 16, ['#644341', '#533844', '#704946'][rand(3)]!)
      for (let i = 0; i < 16; i++)
        r(x + rand(13), y + rand(15), rand(4) + 1, 2, rand(2) ? '#100f214d' : '#dda28620')
    }
  for (const [column, row, ore, shape] of veins)
    shape.forEach((strip, j) =>
      [...strip].forEach((tile, i) => {
        if (tile === '#') rock((column + i) * rockSize, 290 + (row + j) * rockSize, ore)
      }),
    )
  r(0, snowLine + 1, 768, soilLine - snowLine - 1, '#37615c')
  snow(0, snowLine, 768, 3)
}
// Snow-capped dirt steps break up the cutaway.
function terrainDetails() {
  for (const [x, y, w] of [
    [0, 238, 57],
    [0, 224, 32],
    [712, 240, 56],
    [738, 224, 30],
    [231, 248, 36],
    [493, 250, 43],
  ] as const) {
    r(x, y, w, soilLine - y, '#533840')
    for (let j = 0; j < w; j += 4)
      for (let a = y + 4; a < 255; a += 4)
        r(x + j, a, 3 + rand(2), 2 + rand(3), ['#795240', '#5c3b36', '#432d38'][rand(3)]!)
    r(x, y, w, 7, '#38635b')
    snow(x, y - 2, w)
  }
}
function pipe(x: number, y: number, n: number, vertical = false, copper = true) {
  c.save()
  c.translate(x, y)
  if (vertical) {
    c.rotate(Math.PI / 2)
    c.translate(0, -7)
  }
  const a = copper ? '#b55630' : '#54728a',
    b = copper ? '#ffae54' : '#b4e4ec'
  r(0, 0, n, 7, ink)
  r(0, 1, n, 5, a)
  r(0, 2, n, 1, b)
  r(0, 5, n, 1, '#23183177')
  for (let j = 2; j < n - 3; j += 21) box(j, -1, 4, 9, a, b)
  c.restore()
}
function lamp(x: number, y: number) {
  r(x - 1, y - 8, 2, 9, ink)
  box(x - 4, y, 9, 9, '#cf631d', gold)
  r(x - 2, y + 2, 5, 5, '#fffa9b')
  glow(x, y + 4, 24, '#ff9c3180')
}
function lights(x: number, y: number, w: number) {
  for (let i = 0; i < w; i++) {
    let Y = y + Math.floor(7 * Math.abs(Math.sin((i * Math.PI * 3) / w)))
    r(x + i, Y, 1, 1, ink)
    if (i % 9 === 4) {
      let col = ['#ff5252', '#ffdc52', '#3effba', '#70ccff'][i % 4]!
      r(x + i - 1, Y + 1, 3, 4, col)
      r(x + i, Y + 2, 1, 2, 'white')
      glow(x + i, Y + 2, 7, col + '83')
    }
  }
}
function beam(x: number, y: number, w: number, h: number) {
  box(x, y, w, h)
  for (let i = 3; i < Math.max(w, h) - 2; i += 10)
    r(x + (w > h ? i : 3), y + (w > h ? 3 : i), 2, 2, '#283044')
}
function room(x: number, y: number, w: number, h: number, id: number) {
  r(x, y, w, h, ink)
  for (let j = 0; j < h - 7; j += 6)
    for (let i = 0; i < w - 11; i += 13)
      r(
        x + 2 + i + (j % 12 ? 4 : 0),
        y + j,
        12,
        5,
        [
          ['#442932', '#593039', '#673939'],
          ['#24334b', '#293b54', '#324662'],
          ['#1a3b46', '#23505a', '#24444e'],
        ][id % 3]![rand(3)]!,
      )
  pipe(x + 6, y + 16, w - 12, false, id !== 2)
  for (const a of [x + 15, x + w - 34]) {
    pipe(a, y + 12, h - 14, true, id === 2)
    pipe(a + 10, y + 25, h - 28, true, id !== 2)
    if (h > 85) {
      box(a - 3, y + 29, 25, 27, '#17213a')
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++) r(a + i * 10, y + 32 + j * 7, 8, 6, rand(3) ? '#935338' : '#e69549')
    }
    lamp(a + 4, y + 10)
  }
  beam(x, y, 9, h)
  beam(x + w - 9, y, 9, h)
  beam(x - 3, y, w + 6, 9)
  beam(x - 2, y + h - 4, w + 4, 7)
  if (id < 3) {
    snow(x - 4, y - 4, w + 8)
    lights(x, y + 3, w)
  }
}
function chimney(x: number, y: number, h: number) {
  box(x, y, 21, h, '#884138', '#e78258', '#4c2630')
  for (let j = 6; j < h - 8; j += 16) {
    r(x + 1, y + j, 19, 6, '#c3c7ce')
    r(x + 14, y + j, 6, 6, '#788194')
  }
  beam(x - 3, y, 27, 7)
  snow(x - 3, y - 2, 27)
}
function tank(x: number, y: number, w: number, h: number, col: string) {
  box(x + 3, y, w - 6, h)
  box(x, y + 5, w, h - 10, '#375264', '#a4d1db')
  r(x + 4, y + 8, w - 8, h - 16, '#092537')
  r(x + 4, y + 14, w - 8, h - 22, col)
  r(x + 4, y + 14, w - 8, 2, frost)
  r(x + 6, y + 9, 3, h - 19, '#ffffff66')
  r(x + w - 9, y + 9, 5, h - 17, '#10193370')
  for (let i = 0; i < 8; i++) r(x + 5 + rand(w - 11), y + 16 + rand(h - 27), 2, 2, '#ffffff85')
  for (const dy of [5, h - 11]) beam(x - 1, y + dy, w + 2, 6)
}
function vent(x: number, y: number, w: number) {
  box(x, y, w, w)
  for (let j = 4; j < w - 3; j += 3) r(x + 3, y + j, w - 6, 2, ink)
}
// A casing row with a vent, recessed controller and a bolted maintenance port.
function controller(x: number, b: number, w: number, i: number) {
  const y = b - 17,
    cx = x + w / 2
  const accent = ['#f8a246', '#5cdffe', '#53e5b4', '#f3bd4d', '#cea2ff'][i]!
  for (let j = 0; j < w - 1; j += 16) {
    const size = Math.min(w - j, 16)
    box(x + j, y, size, 16, '#778b9a', '#ccd4d5', '#374452')
    if (size >= 12) {
      r(x + j + 3, y + 3, size - 6, 10, '#556274')
      r(x + j + 3, y + 5, size - 6, 1, accent)
      r(x + j + 4, y + 9, 3, 3, ink)
    }
  }
  vent(x, y, 16)
  const a = x + w - 16
  box(a, y, 16, 16, '#a4acb4', '#e3ece5')
  box(a + 3, y + 3, 10, 10, '#313749', '#646a77')
  for (const dx of [2, 12]) for (const dy of [2, 12]) r(a + dx, y + dy, 2, 2, ink)
  r(a + 6, y + 5, 4, 6, accent)
  r(a + 5, y + 6, 6, 4, accent)
  r(a + 7, y + 6, 2, 4, '#41333a')
  box(cx - 14, y - 1, 28, 19, '#818fa3', '#e1edf0')
  r(cx - 11, y + 2, 22, 12, ink)
  r(cx - 9, y + 3, 13, 9, '#2b3542')
  for (let j = 0; j < 3; j++) r(cx + 5 + j * 2, y + 9, 1, 3, accent)
}
function machine(i: number) {
  const [cx, b, w, h] = machines[i]!,
    x = cx - w / 2,
    y = b - h
  for (let j = 0; j < 2; j++) pipe(cx - 18 + j * 29, y - 13, 23, true, !!j)
  box(x, y, w, h, '#38445a')
  for (let j = 0; j < h - 12; j += 16) for (let a = 0; a < w - 13; a += 16) box(x + a, y + j, 16, 16)
  if (i === 0) {
    for (let j = 0; j < 4; j++) {
      box(x + 6, y + 4 + j * 11, w - 12, 12, '#9b4621', '#ffbe4f', '#60242a')
      r(x + 10, y + 8 + j * 11, w - 20, 4, '#ff9424')
    }
    for (let a of [x + 2, x + w - 13]) beam(a, y, 11, h)
    box(cx - 19, b - 39, 38, 33, '#3a2936')
    r(cx - 15, b - 35, 30, 24, '#c33414')
    for (let j = -14; j < 15; j += 3) r(cx + j, b - 14, 3, -(5 + rand(15)), '#ffba18')
    r(cx - 13, b - 20, 26, 7, '#ffef63')
    glow(cx, b - 23, 38, '#ff870997')
  } else if (i === 1) {
    for (let a of [x + 1, x + w - 24]) {
      tank(a, y + 4, 23, h - 6, '#00acca')
      pipe(a + 8, y - 10, 20, true, false)
    }
    for (let j = 0; j < 5; j++) {
      box(cx - 26, y + 5 + j * 12, 52, 13, '#136392', '#8deaff')
      r(cx - 21, y + 9 + j * 12, 42, 4, '#46faff')
      r(cx - 18, y + 10 + j * 12, 36, 2, frost)
    }
    for (let a of [cx - 26, cx + 18]) beam(a, y, 8, h)
    glow(cx, y + 33, 39, '#21ccff5c')
  } else if (i === 2) {
    for (let a = 0; a < 3; a++) tank(x + 2 + a * 27, y - 1, 26, h, ['#21c399', '#53e594', '#18b8bf'][a]!)
    pipe(x, y + 39, w)
  } else if (i === 3) {
    for (let a = 0; a < 3; a++) {
      vent(x + 2 + a * 25, y + 3, 24)
      r(x + 6 + a * 25, y + 29, 16, 4, '#ff9e36')
    }
  } else {
    for (let j = 0; j < 3; j++) box(x + 4, y + 4 + j * 10, w - 8, 10, '#755ba9', '#dfbcff')
    for (let j = 0; j < 6; j++) {
      const a = x + 16 + j * 8
      r(a, y + 6, 5, 26, '#36275d')
      r(a + 1, y + 6, 3, 24, '#d8afff')
      r(a + 1, y + 6, 1, 22, '#ffffff')
    }
    glow(cx, y + 19, 32, '#ca81ff69')
    for (let a of [x + 6, x + w - 14]) pipe(a, y, h, true, false)
  }
  for (let a of [x, x + w - 14]) {
    box(a, y, 14, 7, '#d8a23f', '#ffdd69')
    for (let j = 0; j < 3; j++) for (let n = 0; n < 4; n++) r(a + 2 + j * 4 + n, y + 5 - n, 2, 1, ink)
  }
  beam(x - 2, b - 7, w + 4, 7)
  controller(x, b, w, i)
}
function sign() {
  const letters = [
    '1000110001100011000101110',
    '1000010000100001000011111',
    '1111100100001000010000100',
    '1111010001111101010010011',
    '0111010001111111000110001',
  ]
  box(333, 103, 102, 27, '#232338', '#798698')
  glow(384, 116, 60, '#ffaf2233')
  letters.forEach((s, i) =>
    [...s].forEach((v, j) => {
      if (v === '1') {
        const x = 340 + 18 * i + (j % 5) * 3,
          y = 108 + Math.floor(j / 5) * 3
        r(x, y + 2, 3, 3, '#b84619')
        r(x, y, 3, 3, '#ffdb59')
        r(x, y, 3, 1, '#fff7a4')
      }
    }),
  )
  snow(333, 100, 102)
}
export function landscape() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 1050
  c = canvas.getContext('2d')!
  c.translate(0, 400)
  seed = 99
  sky()
  ground()
  for (const x of [12, 47, 255, 514, 719, 757]) tree(x, 258, 86 + rand(46))
  for (const x of [226, 482]) {
    pipe(x, 224, 60)
    pipe(x, 236, 60, false, false)
    snow(x, 221, 60)
  }
  chimney(82, 88, 80)
  chimney(117, 109, 59)
  for (let i = 0; i < 3; i++) vent(151 + i * 19, 145, 19)
  for (let j = 0; j < 23; j++) r(281 + j * 4, 132 - j * 2, 206 - j * 8, 5, '#22354f')
  for (let j = 0; j < 23; j++)
    for (let x of [280 + j * 4, 480 - j * 4]) {
      r(x, 130 - j * 2, 8, 7, iron)
      r(x, 127 - j * 2, 8, 4, frost)
    }
  sign()
  for (let x of [552, 582]) {
    tank(x, 119, 29, 52, '#268598')
    snow(x + 2, 119, 25)
  }
  pipe(605, 142, 74)
  pipe(672, 142, 29, true)
  pipe(605, 142, 24, true)
  beam(645, 105, 8, 55)
  r(648, 89, 2, 19, ink)
  for (let j = 0; j < 3; j++) r(638 - j * 3, 103 + j * 9, 22 + j * 6, 3, ink)
  room(62, 161, 164, 97, 0)
  room(286, 133, 196, 125, 1)
  room(542, 161, 164, 97, 2)
  // Junction boxes and suspended transmission cables between the three workshops.
  for (const start of [216, 474]) {
    const end = start === 216 ? 290 : 546
    for (let x = start; x <= end; x++) {
      const u = (x - start) / (end - start)
      const y = Math.round(154 + Math.sin(Math.PI * u) * 14)
      r(x, y, 1, 3, ink)
      r(x, y + 1, 1, 1, '#635860')
      r(x, y + 7, 1, 2, ink)
      if ((x - start) % 18 === 9) box(x - 2, y - 1, 4, 6, '#8c532f', '#f7bb63')
    }
    for (const x of [start, end]) {
      box(x - 3, 148, 7, 21)
      for (let j = 0; j < 2; j++) box(x - 5, 152 + j * 7, 11, 5, '#895131', '#f8ad5a')
      snow(x - 4, 146, 9)
    }
  }
  for (let x of [302, 443]) {
    beam(x, 195, 24, 5)
    vent(x + 4, 238, 16)
  }
  for (const x of [28, 736]) tree(x, 264, 70)
  terrainDetails()
  for (let x of [190, 568]) {
    r(x, 261, 22, 77, ink)
    pipe(x + 1, 261, 76, true)
    pipe(x + 12, 261, 76, true, false)
  }
  r(292, 306, 180, 51, ink)
  for (let x = 296; x < 470; x += 14) box(x, 309, 14, 45, '#21283a', '#384254')
  pipe(296, 314, 176)
  pipe(296, 340, 176, false, false)
  for (let x of [330, 382, 434]) lamp(x, 320)
  for (let x of [305, 446]) {
    box(x, 331, 15, 19, '#96552f', '#e2994c')
    for (let j = 0; j < 3; j++) r(x + 2, 333 + j * 6, 11, 2, '#472732')
  }
  for (let x of [329, 411]) {
    beam(x, 345, 26, 6)
    vent(x + 5, 332, 14)
  }
  room(134, 286, 172, 72, 3)
  room(462, 286, 172, 72, 4)
  for (let x of [155, 591]) {
    r(x, 260, 15, 94, ink)
    for (let j = 0; j < 94; j += 7) r(x + 1, 260 + j, 13, 2, '#efa751')
    for (let a of [x, x + 13]) r(a, 258, 2, 96, '#aa6037')
  }
  machines.forEach((_, i) => machine(i))
  return canvas
}
