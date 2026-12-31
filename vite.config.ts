import { readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const notices = ['jersey-10', 'pixelify-sans', 'press-start-2p'].map((font) =>
  readFileSync(new URL('./node_modules/@fontsource/' + font + '/LICENSE', import.meta.url), 'utf8'),
)
export default defineConfig({
  publicDir: false,
  plugins: [
    vue(),
    viteSingleFile(),
    {
      name: 'include-font-licenses',
      transformIndexHtml(html) {
        return html.replace('</body>', '<!--\n' + notices.join('\n') + '\n-->\n</body>')
      },
    },
  ],
})
