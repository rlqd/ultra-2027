// Each triple places a component by its centre in the 180 x 100 opening.
// Keep the part identifiers aligned with saved fault IDs, independent of layout.
export const layouts = [
  [
    [0, 34, 27],
    [1, 90, 30],
    [3, 146, 28],
    [4, 36, 72],
    [5, 90, 73],
    [2, 144, 72],
  ],
  [
    [2, 33, 27],
    [3, 89, 31],
    [0, 147, 28],
    [5, 36, 72],
    [4, 92, 73],
    [1, 146, 71],
  ],
  [
    [0, 34, 27],
    [5, 89, 27],
    [4, 145, 31],
    [1, 35, 73],
    [2, 88, 71],
    [3, 145, 73],
  ],
  [
    [3, 35, 30],
    [2, 91, 27],
    [1, 144, 29],
    [0, 35, 72],
    [4, 89, 70],
    [5, 145, 73],
  ],
  [
    [4, 36, 27],
    [0, 89, 28],
    [2, 146, 27],
    [5, 35, 71],
    [3, 90, 71],
    [1, 145, 73],
  ],
] as const
const ink = '#0b111f',
  steel = '#76889b',
  shine = '#d0e1e7',
  shadow = '#37475c',
  orange = '#ff9e30',
  red = '#ff4931'
export function drawHatch(c: CanvasRenderingContext2D, machine: number, faults: number[], t: number) {
  const color = ['#ff9a34', '#4eddfd', '#40ecac', '#f9c544', '#c7a0ff'][machine]!
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function metal(x: number, y: number, w: number, h: number, base = steel, l = shine, d = shadow) {
    r(x, y, w, h, ink)
    r(x + 1, y + 1, w - 2, h - 2, d)
    r(x + 1, y + 1, w - 3, h - 3, l)
    r(x + 2, y + 2, w - 4, h - 4, base)
  }
  function bolt(x: number, y: number) {
    r(x - 1, y - 1, 3, 3, ink)
    r(x - 1, y - 1, 2, 2, shine)
    r(x, y, 1, 1, shadow)
  }
  function line(x: number, y: number, X: number, Y: number, col: string, size = 1) {
    const n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
    for (let j = 0; j <= n; j++) r(x + ((X - x) * j) / n, y + ((Y - y) * j) / n, size, size, col)
  }
  function spark(x: number, y: number, n: number) {
    const p = (t * 1.7 + n * 0.3) % 1
    r(x + (n - 1) * p * 9, y - 10 * p + 4 * p * p, 2, 2, p < 0.4 ? '#fff6a3' : orange)
  }
  // Interior backing, coolant lines, insulated leads and machine-specific bus bars.
  metal(0, 0, 180, 100, '#475568')
  r(5, 5, 170, 90, ink)
  for (let x = 7; x < 172; x += 11) {
    r(x, 7, 9, 86, '#192639')
    r(x, 8, 2, 84, '#223248')
  }
  const rails = [
    [12, 55, 117, 160],
    [8, 62, 110, 164],
    [14, 57, 112, 158],
    [12, 57, 111, 160],
    [8, 60, 112, 164],
  ][machine]!
  for (const x of rails) {
    metal(x, 6, 8, 88, shadow, steel, ink)
    r(x + 3, 8, 2, 84, color)
    for (let y = 14; y < 93; y += 18) metal(x - 1, y, 10, 5)
  }
  const conduits = [
    [11, 45, 83],
    [16, 47, 80],
    [9, 42, 87],
    [14, 47, 82],
    [10, 46, 84],
  ][machine]!
  for (const y of conduits) {
    if (machine === 1 || machine === 4) metal(6, y, 168, 7, '#4c7796', '#a8dbf1', '#21364e')
    else metal(6, y, 168, 7, '#85452e', '#eea45a', '#392336')
    for (let x = 24; x < 172; x += 32) metal(x, y - 1, 6, 9)
  }
  for (let i = 0; i < 4; i++) {
    const x = (machine % 2 ? 106 : 53) + i * 2
    for (let j = 0; j < 42; j++) {
      const a = x + Math.sin(j * 0.14 + i * 0.4) * 5
      r(a, 28 + j, 4, 2, ink)
      r(a + 1, 28 + j, 2, 2, [color, '#ce4a38', '#306bad', '#e7a634'][i]!)
    }
  }
  for (let x of [4, 175]) for (let y of [4, 49, 95]) bolt(x, y)
  for (let x of [26, 130]) {
    metal(x, 0, 24, 7)
    for (let j = 4; j <= 20; j += 8) r(x + j, 1, 2, 5, shadow)
  }
  for (let x = 66; x < 114; x += 8) for (let j = 0; j < 4; j++) r(x + j, 98 - j, 4, 1, '#f4b542')
  for (const [id, x, y] of layouts[machine]!) {
    const bad = faults.includes(id)
    c.save()
    c.translate(x, y)
    if (id === 0) {
      // Split pipe union and a dripping leak.
      for (const side of [-1, 1]) {
        const a = side < 0 ? -24 : bad ? 4 : 0,
          dy = bad && side > 0 ? 4 : 0
        metal(a, -8 + dy, side > 0 ? 24 - a : 24, 15, '#b86632', '#ffcb72', '#652e26')
        r(a + 2, -4 + dy, 16, 2, '#f5a14c')
        metal(side < 0 ? -12 : bad ? 5 : 1, -11 + dy, 10, 21)
        r(side < 0 ? -9 : bad ? 8 : 4, -8 + dy, 3, 14, shadow)
      }
      if (bad) {
        r(-2, -8, 6, 16, ink)
        r(0, 1, 2, 8, '#6cfaff')
        const fall = (t * 1.6) % 1
        r(-1, 8 + fall * 8, 4, 4, '#2abfff')
        r(0, 8 + fall * 8, 2, 2, '#d9ffff')
      }
    } else if (id === 1) {
      // Pressed armour plate. The crushed section has a deep shadow and torn lip.
      metal(-21, -15, 42, 30, '#92a3b4', '#e1edf3')
      metal(-15, -11, 30, 22, steel, '#afc3d7', shadow)
      for (const a of [-17, 17]) for (const b of [-11, 11]) bolt(a, b)
      if (bad) {
        for (let j = -8; j <= 8; j++) {
          const w = 11 - Math.floor(Math.abs(j) * 0.8)
          r(-w, j, w * 2, 1, j < -4 ? ink : j < 5 ? '#354154' : '#bfcccf')
        }
        for (const [a, b] of [
          [-16, -8],
          [13, -12],
          [16, 6],
          [-9, 11],
        ] as const)
          line(0, 0, a, b, '#202434', 2)
        r(-3, -3, 7, 6, ink)
        r(-1, -1, 3, 2, '#ff7d37')
      } else for (let a = -9; a < 9; a += 6) r(a, -6, 3, 12, '#536479')
    } else if (id === 2) {
      // Slotted fasteners rise out of their sockets when loose.
      metal(-21, -11, 42, 23, shadow)
      for (const a of [-11, 10]) {
        metal(a - 7, -6, 15, 15, ink, steel)
        const dy = bad ? (a < 0 ? -10 : -6) : 0
        if (bad)
          for (let j = dy; j < 4; j += 3) {
            r(a - 3, j, 7, 3, shadow)
            r(a - 4, j, 8, 1, shine)
          }
        metal(a - 7, dy - 6, 15, 13, '#adb9c5', '#eefbff')
        line(a - 4, dy + 3, a + 3, dy - 4, ink, 2)
        if (bad) {
          r(a - 9, dy - 7, 2, 4, orange)
          r(a + 7, dy - 9, 2, 4, orange)
        }
      }
    } else if (id === 3) {
      // Seized rotor in a bearing housing.
      metal(-18, -16, 36, 32, shadow)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 + (bad ? Math.sin(t * 9) * 0.03 : t * 0.65)
        r(Math.cos(a) * 13 - 2, Math.sin(a) * 13 - 2, 5, 5, bad ? '#d67936' : shine)
      }
      for (let j = -12; j <= 12; j++) {
        const n = Math.round(Math.sqrt(144 - j * j))
        r(-n, j, 2 * n + 1, 1, bad ? '#a24a29' : steel)
      }
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4 + (bad ? Math.sin(t * 9) * 0.03 : t * 0.65)
        r(Math.cos(a) * 8 - 2, Math.sin(a) * 8 - 2, 4, 4, ink)
      }
      metal(-5, -5, 11, 11, bad ? '#ff7531' : color)
      if (bad) {
        line(-6, -5, 4, 5, ink, 3)
        line(-5, 5, 5, -5, ink, 3)
        line(-5, -5, 5, 5, '#ffcf57', 2)
        line(-5, 5, 5, -5, '#ffcf57', 2)
        for (let j = 0; j < 3; j++) spark(11, -6, j)
      }
    } else if (id === 4) {
      metal(-21, -15, 42, 30, '#19615a', '#52bd9d', '#123632')
      for (let j = -10; j < 12; j += 5) {
        r(-17, j, 34, 1, '#7ed194')
        r(-18, j, 3, 2, '#f7d179')
        r(16, j, 3, 2, '#f7d179')
      }
      for (let j = -6; j <= 6; j += 3) r(-10, j, 21, 2, shine)
      metal(-8, -9, 17, 18, '#19202c', steel)
      if (bad) {
        r(-5, -6, 14, 11, '#432222')
        r(3, 0, 11, 8, '#27212b')
        line(-6, -8, 2, -1, red, 2)
        line(2, -1, -3, 4, orange, 2)
        line(-3, 4, 3, 8, red, 2)
        for (let j = 0; j < 3; j++) spark(3, -5, j)
      } else r(-4, -4, 9, 8, '#35475d')
    } else {
      // Debris wedged into an intake grille.
      metal(-20, -15, 40, 30, shadow)
      for (let j = -10; j < 13; j += 5) {
        r(-16, j, 32, 4, ink)
        r(-16, j, 32, 1, steel)
      }
      if (bad) {
        for (let j = -14; j < 14; j++) {
          const a = Math.round(j * 0.52),
            w = Math.min(8, 15 - Math.abs(j))
          r(a - w, j, w * 2 + 2, 1, ink)
          r(a - w + 1, j, w * 2, 1, '#ad4bd6')
          r(a - w + 1, j, w, 1, '#ef9bff')
        }
        line(-6, -12, -2, -3, '#fff1ff', 2)
      }
    }
    if (bad) {
      // Fault lamps pulse in place. A dark bezel keeps them legible over moving parts.
      r(12, 7, 10, 11, ink)
      r(13, 8, 8, 9, Math.sin(t * 5) > 0 ? '#ff3c29' : '#b72824')
      r(16, 9, 2, 4, 'white')
      r(16, 14, 2, 2, 'white')
    }
    c.restore()
  }
}
