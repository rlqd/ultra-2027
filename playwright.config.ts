import { defineConfig } from '@playwright/test'
import { pathToFileURL } from 'node:url'
const offline = process.env.ULTRA_OFFLINE === '1'
export default defineConfig({
  testDir: './tests',
  use: {
    offline,
    baseURL: offline ? pathToFileURL('dist/index.html').href : 'http://127.0.0.1:5181',
    screenshot: 'only-on-failure',
  },
  webServer: offline
    ? undefined
    : {
        command: 'npm run dev -- --host 127.0.0.1 --port 5181 --strictPort --bypass-lock',
        url: 'http://127.0.0.1:5181',
      },
  expect: { timeout: 3000 },
  timeout: 25000,
})
