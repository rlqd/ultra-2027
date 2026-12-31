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
  r(6, 7, 168, 86, '#08101e55')
  for (const [id, x, y] of layouts[machine]!) {
    const bad = faults.includes(id)
    c.save()
    c.translate(x, y)
    if (id === 0) {
      // The two pipe runs share a dark gasket. A loose flange exposes the seam.
      const copper = [
        ink,
        '#cd712f',
        '#ffcb77',
        '#ffedac',
        '#ffc15a',
        '#eb8539',
        '#db692b',
        '#ba4b22',
        '#893619',
        '#572331',
        ink,
      ]
      r(-24, -11, 48, 11, ink)
      for (let j = 0; j < copper.length; j++) r(-23, -11 + j, 46, 1, copper[j]!)
      for (const side of [-1, 1]) {
        c.save()
        c.scale(side, 1)
        // Wide collars on the supply lines, with a recessed steel union in the middle.
        metal(19, -13, 5, 15, '#b9642d', '#ffdb87', '#622d23')
        r(21, -9, 1, 5, '#faad52')
        const offset = bad ? 3 : 0
        metal(offset, -15, 9, 19, '#6e839a', '#d8eeff', '#283444')
        r(offset + 2, -12, 5, 3, '#aec6d5')
        r(offset + 2, -9, 5, 2, '#effaff')
        r(offset + 2, -2, 5, 2, '#425067')
        bolt(offset + 5, -13)
        bolt(offset + 5, 1)
        c.restore()
      }
      if (bad) {
        r(-3, -12, 6, 13, ink)
        r(-3, -10, 6, 2, '#708597')
        r(-2, -9, 4, 8, '#293b50')
        r(-2, -4, 4, 4, '#168ac2')
        r(-1, -3, 2, 5, '#82eeff')
        // The neck stretches, pinches off, then the round bead accelerates down.
        const phase = (t * 1.25) % 1
        const fall = Math.max(0, (phase - 0.52) / 0.48)
        const tip = 1 + Math.round(phase * 2 + fall * fall * 4)
        if (!fall) r(0, 0, 1, tip + 1, '#bcfaff')
        const widths = [0, 0, 1, 1, 2, 3, 4, 4, 4, 4, 3, 2]
        for (let j = 0; j < widths.length; j++) {
          const w = widths[j]!
          r(-w - 1, tip + j, 2 * w + 3, 2, '#052440')
          r(-w, tip + j, 2 * w + 1, 1, j < 5 ? '#79eeff' : j < 9 ? '#13bdfb' : '#2678ea')
          if (w > 1) r(w, tip + j, 1, 1, '#5de4ff')
        }
        r(-2, tip + 6, 2, 3, '#efffff')
        r(-1, tip + 5, 1, 1, '#fff')
        r(-1, tip + 10, 3, 1, '#79eaff')
      }
    } else if (id === 1) {
      // Riveted sheet metal folds inward at the impact. The edge bands bend with it.
      for (let j = -21; j <= 21; j++) {
        const fold = bad ? Math.max(0, 1 - Math.abs(j + 2) / 14) : 0
        const y = -15 + Math.round(fold * 7)
        const h = 31 - Math.round(fold * 4)
        r(j, y, 1, h, ink)
        if (Math.abs(j) === 21) continue
        r(j, y + 1, 1, h - 2, shadow)
        r(j, y + 1, 1, h - 4, shine)
        r(j, y + 3, 1, h - 7, Math.abs(j) > 18 ? steel : '#a4b7c8')
        if (Math.abs(j) < 14) {
          for (let k = 0; k < 4; k++) r(j, y + 3 + k, 1, 1, (j + k + 16) % 8 < 4 ? '#202739' : '#ffc747')
        }
      }
      for (const a of [-17, 17]) for (const b of [-11, 11]) bolt(a, b)
      if (bad) {
        for (let j = -13; j <= 13; j++) {
          const d = 1 - Math.abs(j) / 14
          const top = -4 + Math.abs(j) * 0.44,
            depth = Math.round(12 * d)
          r(j - 1, top, 1, depth + 2, shine)
          r(j - 1, top, 1, depth, j < 0 ? '#64748a' : '#435168')
          r(j - 1, top, 1, Math.round(6 * d), '#28354c')
        }
        line(-14, -5, -5, 0, '#536680', 2)
        line(3, -1, 13, -6, '#657991', 2)
        line(-11, 10, -5, 6, '#f0f7ff', 2)
        line(5, 6, 12, 10, shine)
      } else {
        for (const y of [-4, 4]) {
          r(-13, y, 27, 3, steel)
          r(-13, y, 27, 1, '#e2eef0')
        }
      }
    } else if (id === 2) {
      // A pair of cross-head screws in a brass mounting strip.
      metal(-21, 2, 42, 13, '#99601e', '#fbd369', '#593422')
      for (const a of [-10, 10]) {
        r(a - 7, 5, 14, 6, '#543624')
        r(a - 5, 4, 10, 8, ink)
        const lift = bad ? (a < 0 ? 16 : 13) : 0
        const y = 5 - lift + (bad ? Math.round(Math.sin(5 * t + a)) : 0)
        if (bad) {
          r(a - 5, y, 11, 9 - y, ink)
          r(a - 4, y, 9, 8 - y, steel)
          for (let j = y + 5; j < 9; j += 3) {
            line(a - 4, j, a + 4, j - 2, shadow, 2)
            line(a - 4, j - 1, a + 4, j - 3, shine)
          }
        }
        for (let j = -7; j <= 7; j++) {
          const n = Math.round(Math.sqrt(56 - j * j))
          r(a - n - 1, y + j, 2 * n + 3, 4, ink)
          r(a - n, y + j, 2 * n + 1, 3, shadow)
          r(a - n, y + j, 2 * n + 1, 1, j < -4 ? '#ffffff' : j > 4 ? '#8495a8' : '#c2d5e2')
        }
        r(a - 5, y - 1, 11, 3, ink)
        r(a - 1, y - 5, 3, 11, ink)
      }
    } else if (id === 3) {
      // Interlocked spur gears stall together. A repaired pair counter-rotates.
      metal(-22, -16, 44, 32, '#1c2737', '#58657b', ink)
      const turn = bad ? 0.095 * Math.sin(t * 10) : t * 0.85
      for (const side of [-1, 1]) {
        const cx = side * 10,
          cy = side * 3
        const angle = side * turn + 0.29 + (side === 1 ? Math.PI / 8 : 0)
        const face = side === 1 ? (bad ? '#dc762d' : '#f5ad3b') : bad ? '#c58e61' : '#c6deec'
        for (let j = -12; j <= 12; j++)
          for (let k = -12; k <= 12; k++) {
            const d = Math.hypot(k, j)
            const radius = Math.cos(8 * (Math.atan2(j, k) - angle)) > 0 ? 12 : 8.5
            if (d > radius) continue
            const col =
              d < 2.5
                ? ink
                : d < 4
                  ? face
                  : d < 6
                    ? '#37445c'
                    : d > radius - 1.2
                      ? j < 0
                        ? '#fff1cf'
                        : '#6a5040'
                      : face
            r(cx + k, cy + j, 1, 1, col)
          }
      }
      if (bad) {
        for (const side of [-1, 1]) {
          line(0, side * 6, side * 4, side * 12, orange, 2)
          line(0, side * 6, -side * 3, side * 9, '#ffef83', 2)
        }
        for (let j = 0; j < 3; j++) spark(1, -2, j)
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
