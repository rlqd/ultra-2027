import { expect, test } from '@playwright/test'
import { en } from '../src/game'
import { loot, machines } from '../src/art'

test.use({ viewport: { width: 375, height: 667 }, hasTouch: true })
test('freezer chest is visible beside the turbine at spawn', async ({ page }) => {
  await page.goto('./index.html')
  const chest = page.locator('.hit').nth(machines.length + 4)
  await expect(chest).toBeInViewport()
  const b = (await chest.boundingBox())!
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await expect(page.locator('.bar button').nth(4)).not.toHaveClass(/empty/)
})
test('keyboard focus reveals all map targets without native scrolling', async ({ page }) => {
  await page.goto('./index.html')
  const buttons = await page.locator('.hit').all()
  expect(buttons.length).toBe(11)
  for (const button of buttons) {
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()
    await expect(button).toBeInViewport()
    expect(await page.locator('main').evaluate((el) => el.scrollLeft + el.scrollTop)).toBe(0)
  }
})
test('finish on a phone by dragging between factories and tapping the artwork without hints', async ({
  browserName,
  page,
}) => {
  test.skip(browserName !== 'chromium', 'Native multi-event touch drags require CDP')
  await page.goto('./index.html')
  const session = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x === undefined ? [] : [{ x, y: 240, id: 1 }],
    })
  const point = async (x: number, y: number) => {
    const canvas = (await page.locator('main canvas').boundingBox())!
    return { x: canvas.x + (x * canvas.width) / 768, y: canvas.y + ((y + 400) * canvas.height) / 1050 }
  }
  const visit = async (x: number, y: number) => {
    for (let n = 0; n < 6; n++) {
      const spot = await point(x, y)
      if (spot.x >= 40 && spot.x <= 335) {
        await page.touchscreen.tap(spot.x, spot.y)
        return
      }
      const start = spot.x < 40 ? 45 : 330
      await touch('touchStart', start)
      for (let i = 1; i <= 5; i++)
        await touch('touchMove', start + (Math.max(-280, Math.min(280, 188 - spot.x)) * i) / 5)
      await touch('touchEnd')
      await expect(page.locator('.shade')).toBeHidden()
    }
    throw new Error('Could not reach ' + x)
  }
  for (const i of [5, 2, 0, 1, 4, 3]) {
    const [x, y] = loot[i]!
    await visit(x, y - 8)
    await expect(page.locator('.bar button').nth(i)).not.toHaveClass(/empty/)
  }
  for (const i of [2, 4, 1, 3, 0]) {
    const [x, y, , h] = machines[i]!
    await visit(x, y - h - 10)
    await expect(page.locator('.machine')).toBeVisible()
    const reports = (await page.locator('.report').allTextContents()).map((s) => s.trim())
    expect(reports.length).toBeGreaterThan(0)
    for (const report of reports) {
      await page.locator('.bar button').nth(en.faults.indexOf(report)).tap()
      await page.getByRole('button', { name: report, exact: true }).tap()
    }
  }
  await expect(page.locator('h1')).toHaveText('ULTRA')
  await expect(page.locator('.fx')).toBeVisible()
  const first = await page.locator('.fx').screenshot()
  await page.waitForTimeout(120)
  expect(await page.locator('.fx').screenshot()).not.toEqual(first)
})

test('raised terrain joins the soil without a buried strip of grass or tree pixels', async ({
  page,
}) => {
  await page.goto('./index.html')
  const gaps = await page.locator('main canvas').evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d')!
    // The map starts 400 pixels down the canvas. Check the join beneath each snow bank.
    const strip = context.getImageData(0, 400 + 258, canvas.width, 3)
    const gaps: number[] = []
    for (const [start, end] of [
      [0, 57],
      [231, 267],
      [493, 536],
      [712, 768],
    ] as const) {
      for (let x = start; x < end; x++) {
        for (let row = 0; row < strip.height; row++) {
          const i = (row * strip.width + x) * 4
          const [red, green, blue, alpha] = strip.data.slice(i, i + 4)
          // Dirt is warm brown, unlike foliage, snow or the dark background.
          if (alpha !== 255 || red! <= green! || red! < blue!) gaps.push(x)
        }
      }
    }
    return gaps
  })
  expect(gaps).toEqual([])
})
