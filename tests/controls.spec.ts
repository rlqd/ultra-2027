import { test, expect } from '@playwright/test'
test('dragging from a machine does not inspect it, zoom works, reset can be cancelled', async ({
  page,
}) => {
  await page.setViewportSize({ width: 420, height: 780 })
  await page.goto('./index.html')
  const world = page.locator('.world')
  const before = await world.getAttribute('style')
  await page.mouse.move(210, 390)
  await page.mouse.down()
  await page.mouse.move(360, 400, { steps: 6 })
  await page.mouse.up()
  await expect(page.locator('.shade')).toBeHidden()
  await expect(world).not.toHaveAttribute('style', before!)
  await page.locator('.zoom button').first().click()
  await expect(page.locator('.zoom button').last()).toBeEnabled()
  await page.locator('.zoom button').last().click()
  await expect(page.locator('.zoom button').last()).toBeDisabled()
  await page.locator('nav button').last().click()
  await page.locator('.action').click()
  await page.locator('.action').first().click()
  await expect(page.locator('.shade')).toBeHidden()
})
test('a selected tool only repairs the damaged part and progress survives reload', async ({ page }) => {
  await page.goto('./index.html')
  await page.evaluate(() =>
    localStorage.setItem(
      'ultra.run',
      JSON.stringify({ found: [true, true, true, true, true, true], faults: [[0], [2], [3], [4], [5]] }),
    ),
  )
  await page.reload()
  await page.keyboard.press('1')
  await page.locator('.hit').first().click()
  await expect(page.locator('.progress')).toContainText('0/5')
  await page.locator('.report').click()
  await page.locator('.part:not(.damaged)').first().click()
  await expect(page.locator('.feedback')).toContainText('This part is working')
  await expect(page.locator('.report')).toHaveCount(1)
  await page.locator('.part.damaged').click()
  await expect(page.locator('.progress')).toContainText('1/5')
  await page.reload()
  await expect(page.locator('.progress')).toContainText('1/5')
  await page.locator('.hit').first().click()
  await expect(page.locator('section')).toContainText('Machine online')
  await page.keyboard.press('Escape')
  await expect(page.locator('.shade')).toBeHidden()
})
test('malformed local data recovers to a playable run', async ({ page }) => {
  await page.goto('./index.html')
  await page.evaluate(() => localStorage.setItem('ultra.run', '{"faults":1}'))
  await page.reload()
  await expect(page.locator('.empty')).toHaveCount(6)
  await expect(page.locator('.hit')).toHaveCount(11)
})
test('pinch zoom and touch drag do not activate a machine', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Touch gestures use Chrome DevTools Protocol')
  await page.setViewportSize({ width: 390, height: 820 })
  await page.goto('./index.html')
  const session = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', xs: number[]) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: xs.map((x, id) => ({ x, y: 415, id })),
    })
  await touch('touchStart', [165, 225])
  await touch('touchMove', [115, 275])
  await touch('touchEnd', [])
  await expect(page.locator('.zoom button').last()).toBeEnabled()
  const before = await page.locator('.world').getAttribute('style')
  await touch('touchStart', [195])
  await touch('touchMove', [330])
  await touch('touchEnd', [])
  await expect(page.locator('.world')).not.toHaveAttribute('style', before!)
  await expect(page.locator('.shade')).toBeHidden()
})

test('manual locale, audio and a partial repair survive rotation and reload', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('./index.html')
  await page.evaluate(() =>
    localStorage.setItem(
      'ultra.run',
      JSON.stringify({
        found: [true, true, true, true, true, true],
        faults: [[0], [0, 1, 2], [0], [0], [0]],
      }),
    ),
  )
  await page.reload()
  await page.locator('nav button').nth(1).click()
  await page.locator('nav button').first().click()
  await page.locator('.hit').nth(1).click()
  await page.locator('.part.damaged').first().click()
  await expect(page.locator('.report')).toHaveCount(3)
  await page.locator('.bar button').first().click()
  await page.getByRole('button', { name: 'Труба расшаталась.' }).click()
  await expect(page.locator('.report')).toHaveCount(2)
  await page.setViewportSize({ width: 667, height: 375 })
  await expect(page.locator('.part.damaged').last()).toBeInViewport()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page.locator('nav button').first()).toHaveAttribute('aria-pressed', 'false')
  await page.locator('.hit').nth(1).click()
  await expect(page.locator('.report')).toHaveCount(2)
  await expect(page.locator('h2')).toHaveText('Большая паровая турбина')
  await page.keyboard.press('2')
  await page.getByRole('button', { name: 'Обшивка помята.' }).click()
  await page.keyboard.press('3')
  await page.getByRole('button', { name: 'Винты ослабли.' }).click()
  await expect(page.locator('.progress')).toContainText('1/5')
  await page.locator('nav button').last().click()
  await page.locator('.action').click()
  await page.locator('.action').last().click()
  await expect(page.locator('.progress')).toContainText('0/5')
  await expect(page.locator('.empty')).toHaveCount(6)
})
test('game stays interactive with browser storage disabled', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('storage disabled')
      },
    }),
  )
  await page.goto('./index.html')
  await page.locator('.hit').nth(5).click()
  await expect(page.locator('.empty')).toHaveCount(5)
  await page.locator('.hit').first().click()
  await expect(page.locator('.part.damaged').first()).toBeVisible()
})

test('Russian language switch loads the bundled pixel font and preserves the tab title', async ({
  page,
}) => {
  await page.goto('./index.html')
  await expect(page).toHaveTitle('GTNH 4.0')
  await page.locator('nav button').nth(1).click()
  await expect(page.locator('.progress')).toContainText('Машины')
  const result = await page.evaluate(async () => {
    const family = getComputedStyle(document.querySelector('.progress span')!).fontFamily
    const fonts = await document.fonts.load('64px ' + family, 'Машины печь')
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.font = '64px ' + family
    const height = (s: string) => ctx.measureText(s).actualBoundingBoxAscent
    return {
      loaded: fonts.some((f) => f.family.includes('Ultra Cyrillic') && f.status === 'loaded'),
      lower: height('ьы'),
      upper: height('ЬЫ'),
    }
  })
  expect(result.loaded).toBe(true)
  expect(result.lower).toBeLessThan(result.upper)
  await expect(page).toHaveTitle('GTNH 4.0')
})
