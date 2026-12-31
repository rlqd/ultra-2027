import { defineConfig } from '@playwright/test'
export default defineConfig({
 testDir:'./tests',
 use:{baseURL:'http://127.0.0.1:5181',screenshot:'only-on-failure'},
 webServer:{command:'npm run dev -- --host 127.0.0.1 --port 5181 --strictPort --bypass-lock',url:'http://127.0.0.1:5181'},
 expect:{timeout:3000},timeout:25000,
})
