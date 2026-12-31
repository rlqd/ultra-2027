import { test, expect } from '@playwright/test'
import { newRun, en, ru } from '../src/game'
test('every run needs six tools and every machine needs one to three distinct repairs', () => {
  for (let i = 0; i < 2000; i++) {
    const { found, faults } = newRun()
    if (
      found.some(Boolean) ||
      faults.length !== 5 ||
      faults.some((a) => !a.length || a.length > 3 || new Set(a).size !== a.length) ||
      new Set(faults.flat()).size !== 6
    )
      throw Error('Invalid run')
  }
})
for (const [width, height, touch, locale] of [
  [1366, 768, false, 'en-US'],
  [390, 844, true, 'ru-RU'],
  [844, 390, true, 'en-GB'],
  [320, 568, true, 'ru-RU'],
] as const) {
  test.describe(width + 'x' + height, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, locale })
    test('collect every tool, reload, repair and replay', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('./index.html')
      const lang = locale.startsWith('ru') ? ru : en
      const tap = async (selector: string) => {
        const button = page.locator(selector).first()
        await expect(button).toBeInViewport()
        const rect = await button.boundingBox()
        if (!rect) throw Error(selector)
        const x = rect.x + rect.width / 2,
          y = rect.y + rect.height / 2
        expect(
          await button.evaluate((el) => {
            const b = el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
          }),
          selector + ' is covered',
        ).toBeTruthy()
        if (touch) await page.touchscreen.tap(x, y)
        else await page.mouse.click(x, y)
      }
      await expect(page.locator('.progress')).toContainText(lang.title)
      await tap('nav button:nth-child(2)')
      await expect(page.locator('.progress')).not.toContainText(lang.title)
      await tap('nav button:nth-child(2)')
      await tap('nav button:last-child')
      await expect(page.locator('h2')).toHaveText(lang.help)
      await tap('.exit')
      for (let i = 0; i < 6; i++) {
        if (width < 500) await tap('.bar button:nth-child(' + (i + 1) + ')')
        await tap('.hit:nth-of-type(6)')
        await expect(page.locator('.empty')).toHaveCount(5 - i)
      }
      await page.reload()
      await expect(page.locator('.empty')).toHaveCount(0)
      for (let i = 0; i < 5; i++) {
        if (width < 500) {
          await tap('.progress')
          await page.locator('.row').nth(i).tap()
        } else await tap('.hit:nth-of-type(' + (i + 1) + ')')
        const reports = (await page.locator('.report').allTextContents()).map((s) => s.trim())
        expect(reports.length).toBeGreaterThan(0)
        await expect(page.locator('.part')).toHaveCount(6)
        await expect(page.locator('.part.damaged')).toHaveCount(reports.length)
        await expect(page.locator('.console button,.console img')).toHaveCount(0)
        for (const tool of lang.tools)
          await expect(page.locator('.machine section')).not.toContainText(tool)
        const target = (report: string) => '.part[aria-label="' + report + '"]'
        const wrong = lang.faults.findIndex((report) => !reports.includes(report))
        await tap('.bar button:nth-child(' + (wrong + 1) + ')')
        await tap(target(reports[0]!))
        await expect(page.locator('.feedback')).toHaveText(lang.wrong)
        for (const [n, report] of reports.entries()) {
          await tap('.bar button:nth-child(' + (lang.faults.indexOf(report) + 1) + ')')
          await expect(page.locator('.report')).toHaveCount(reports.length - n)
          await tap(target(report))
        }
        await expect(page.locator('.progress')).toContainText(i + 1 + '/5')
      }
      await expect(page.locator('h1')).toHaveText('ULTRA')
      await expect(page.locator('h2')).toHaveText(lang.win)
      await page.reload()
      await tap('.victory button')
      await expect(page.locator('.empty')).toHaveCount(6)
      expect(errors).toEqual([])
    })
  })
}
