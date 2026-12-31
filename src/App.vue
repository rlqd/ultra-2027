<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import Hatch from './Hatch.vue'
import { machines, loot, chests, landscape } from './art'
import { animate, fireworks, sprites } from './effects'
import { read, save, resume, newRun, en, ru } from './game'

const russian = ref((read('language') || navigator.language).startsWith('ru'))
const l = computed(() => (russian.value ? ru : en))
watch(russian, (v) => {
  document.documentElement.lang = v ? 'ru' : 'en'
  save('language', document.documentElement.lang)
  message.value = ''
})
const run = ref(resume()),
  sound = ref(read('sound') !== 'off')
const done = computed(() => run.value.faults.filter((a) => !a.length).length)
const panel = ref<'' | 'help' | 'machine' | 'reset' | 'win' | 'list'>(done.value === 5 ? 'win' : '')
const onlineSince = machines.map(() => -Infinity)
const active = ref(0),
  selected = ref(-1),
  hover = ref(-1),
  message = ref('')
const faults = computed(() => run.value.faults[active.value]!)
const icons = sprites.map((a) => a.toDataURL())
let audio: AudioContext | undefined,
  timer = 0,
  frame = 0
function beep(hz = 480) {
  if (!sound.value || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  const o = audio.createOscillator(),
    g = audio.createGain()
  o.type = 'triangle'
  o.frequency.value = hz
  o.connect(g)
  g.connect(audio.destination)
  g.gain.value = 0.13
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18)
  o.start()
  o.stop(audio.currentTime + 0.2)
}
function toggleSound() {
  sound.value = !sound.value
  save('sound', sound.value ? 'on' : 'off')
  beep()
}
function locateMachine(i: number) {
  const [x, y] = machines[i]!
  center(x, y - 30)
  inspect(i)
}
function notice(text: string) {
  clearTimeout(timer)
  message.value = text
  timer = window.setTimeout(() => (message.value = ''), 2600)
}
function close() {
  panel.value = ''
  message.value = ''
  hover.value = -1
}
function persist() {
  save('run', JSON.stringify(run.value))
}
function restart() {
  run.value = newRun()
  selected.value = -1
  close()
  home()
  persist()
}
function collect(i: number) {
  if (run.value.found[i]) return
  run.value.found[i] = true
  selected.value = -1
  hover.value = -1
  persist()
  const target = document.querySelectorAll('.bar button')[i]
  const bounds = target?.getBoundingClientRect()
  if (bounds && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const [x, y] = loot[i]!
    const dx = width.value / 2 + (x - cx.value) * scale.value - bounds.x - bounds.width / 2
    const dy = height.value / 2 + (y - 10 - cy.value) * scale.value - bounds.y - bounds.height / 2
    target
      ?.querySelector('img')
      ?.animate(
        [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.15)' },
          { transform: 'translate(' + dx * 0.65 + 'px,' + (dy - 45) + 'px) scale(1.5)', offset: 0.32 },
          { transform: 'none' },
        ],
        { duration: 450, easing: 'ease-in' },
      )
  }
  notice(l.value.found + ' • ' + l.value.tools[i])
  beep(870)
}
function inspect(i: number) {
  close()
  active.value = i
  panel.value = 'machine'
  beep(320)
}
function choose(i: number) {
  if (!run.value.found[i]) {
    selected.value = -1
    if (panel.value === 'machine') {
      notice(l.value.unavailable)
      return
    }
    const [x, y] = loot[i]!
    center(x, y - 10)
    notice(l.value.tools[i] + ' • ' + l.value.hints[i])
    return
  }
  selected.value = selected.value === i ? -1 : i
  message.value = ''
  if (!panel.value && selected.value !== -1) notice(l.value.tools[i]!)
  beep()
}
function repair(i: number) {
  if (panel.value !== 'machine') return
  const j = faults.value.indexOf(i)
  if (j < 0) {
    notice(l.value.intact)
    return
  }
  if (selected.value < 0) {
    notice(l.value.select)
    beep(160)
    return
  }
  if (selected.value !== i) {
    notice(l.value.wrong)
    beep(130)
    return
  }
  selected.value = -1
  faults.value.splice(j, 1)
  if (!faults.value.length) onlineSince[active.value] = performance.now() / 1000
  persist()
  beep(faults.value.length ? 640 : 1060)
  if (done.value === 5) {
    panel.value = 'win'
    message.value = ''
  } else if (!faults.value.length) {
    close()
    notice(l.value.online + ' • ' + l.value.machines[active.value])
  } else notice(l.value.fixed + ' • ' + l.value.parts[i])
}
const surface = ref<HTMLCanvasElement>(),
  fx = ref<HTMLCanvasElement>()
const width = ref(innerWidth),
  height = ref(innerHeight),
  zoom = ref(1),
  cx = ref(384),
  cy = ref(212)
const base = computed(() => Math.max(width.value / 768, height.value / 458))
const scale = computed(() => base.value * zoom.value)
const worldStyle = computed(() => ({
  transform:
    'translate(' +
    Math.round(width.value / 2 - cx.value * scale.value) +
    'px,' +
    Math.round(height.value / 2 - cy.value * scale.value) +
    'px) scale(' +
    scale.value +
    ')',
}))
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
function center(x: number, y: number) {
  const hw = width.value / scale.value / 2,
    hh = height.value / scale.value / 2
  cx.value = clamp(x, hw, 768 - hw)
  cy.value = clamp(y, Math.min(212, hh + 10), Math.max(212, 451 - hh))
}
function home() {
  zoom.value = 1
  const clearance = height.value <= 510 ? 68 : Math.min(74, height.value * 0.074) + 50
  center(384, Math.max(212, 360 - (height.value / 2 - clearance) / scale.value))
}
function magnify(f: number, x = width.value / 2, y = height.value / 2) {
  const old = scale.value
  zoom.value = clamp(zoom.value * f, 1, 3.5)
  const change = 1 / old - 1 / scale.value
  center(cx.value + (x - width.value / 2) * change, cy.value + (y - height.value / 2) * change)
}
function resize() {
  width.value = innerWidth
  height.value = innerHeight
  if (zoom.value === 1 && cx.value === 384) home()
  else center(cx.value, cy.value)
  fx.value!.width = innerWidth
  fx.value!.height = innerHeight
}
const showPan = ref(true)
const pointers = new Map<number, PointerEvent>()
let dragged = false,
  startX = 0,
  startY = 0
function down(e: PointerEvent) {
  if (e.button !== 0) return
  if (!pointers.size) {
    startX = e.clientX
    startY = e.clientY
    dragged = false
  } else dragged = true
  pointers.set(e.pointerId, e)
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  const prev = pointers.get(e.pointerId)
  if (!prev) return
  if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) dragged = true
  if (!dragged) return
  showPan.value = false
  const other = [...pointers.values()].find((p) => p.pointerId !== e.pointerId)
  if (other) {
    const dist = (a: PointerEvent) => Math.hypot(a.clientX - other.clientX, a.clientY - other.clientY)
    magnify(
      dist(e) / Math.max(1, dist(prev)),
      (e.clientX + other.clientX) / 2,
      (e.clientY + other.clientY) / 2,
    )
  } else
    center(
      cx.value - (e.clientX - prev.clientX) / scale.value,
      cy.value - (e.clientY - prev.clientY) / scale.value,
    )
  pointers.set(e.pointerId, e)
}
// A browser may suppress the compatibility click just after a swipe.
function endTap(e: PointerEvent, i: number) {
  if (
    e.pointerType === 'touch' &&
    pointers.has(e.pointerId) &&
    !dragged &&
    Math.hypot(e.clientX - startX, e.clientY - startY) <= 6
  )
    activate(i)
}
function clicked(e: MouseEvent, i: number) {
  if ((e as PointerEvent).pointerType === 'touch' || (dragged && e.detail)) return
  activate(i)
}
function activate(i: number) {
  if (i >= 5) {
    collect(i - 5)
    return
  }
  inspect(i)
}
// Keep keyboard navigation in the same coordinate system as touch and mouse panning.
function reveal(e: FocusEvent, x: number, y: number) {
  if (!(e.target as HTMLElement).matches(':focus-visible')) return
  center(x, y)
  showPan.value = false
}
function key(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') close()
  if (panel.value && panel.value !== 'machine') return
  if (!e.repeat && /^[1-6]$/.test(e.key)) choose(Number(e.key) - 1)
  if (panel.value) return
  if (e.key === '+' || e.key === '=') magnify(1.25)
  if (e.key === '-') magnify(0.8)
  const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft'),
    dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
  if (dx || dy) {
    e.preventDefault()
    center(cx.value + dx * 26, cy.value + dy * 26)
  }
}
onMounted(() => {
  document.documentElement.lang = russian.value ? 'ru' : 'en'
  persist()
  resize()
  const bg = landscape(),
    c = surface.value!.getContext('2d')!,
    f = fx.value!.getContext('2d')!
  let last = -100
  function tick(ms: number) {
    frame = requestAnimationFrame(tick)
    if (ms - last < 32) return
    last = ms
    c.drawImage(bg, 0, 0)
    c.save()
    c.translate(0, 400)
    animate(c, ms / 1000, run.value.found, run.value.faults, hover.value, onlineSince)
    c.restore()
    if (panel.value === 'win') {
      f.clearRect(0, 0, width.value, height.value)
      fireworks(f, ms / 1000, width.value, height.value)
    }
  }
  tick(0)
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', key)
})
onUnmounted(() => {
  window.removeEventListener('resize', resize)
  window.removeEventListener('keydown', key)
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  void audio?.close()
})
</script>
<template>
  <main
    :inert="!!panel"
    @touchstart.prevent
    @pointerdown="down"
    @pointermove="move"
    @pointerup="pointers.delete($event.pointerId)"
    @pointercancel="pointers.delete($event.pointerId)"
    @lostpointercapture="pointers.delete($event.pointerId)"
    @wheel.prevent="magnify(Math.exp(-$event.deltaY * 0.0015), $event.clientX, $event.clientY)"
  >
    <div class="world" :style="worldStyle">
      <canvas ref="surface" width="768" height="1050" />
      <button
        v-for="([x, y, w, h], i) in machines"
        :key="i"
        class="hit"
        :aria-label="l.machines[i]"
        :style="{
          left: x - w / 2 + 'px',
          top: y - h - 24 + 'px',
          width: w + 'px',
          height: h + 24 + 'px',
        }"
        @focus="reveal($event, x, y - h / 2)"
        @pointerenter="hover = i"
        @pointerleave="hover = -1"
        @pointerup="endTap($event, i)"
        @click="clicked($event, i)"
      />
      <template v-for="([x, y], i) in loot" :key="i">
        <button
          v-if="!run.found[i]"
          class="hit"
          :aria-label="chests.includes(i) ? l.chest : l.tools[i]"
          :style="{ left: x - 17 + 'px', top: y - 29 + 'px', width: '34px', height: '36px' }"
          @focus="reveal($event, x, y - 10)"
          @pointerenter="hover = i + 5"
          @pointerleave="hover = -1"
          @pointerup="endTap($event, i + 5)"
          @click="clicked($event, i + 5)"
        />
      </template>
    </div>
  </main>
  <header v-show="panel !== 'win'" :inert="!!panel">
    <button class="progress frame" @click="panel = 'list'">
      <svg viewBox="0 0 20 20" width="36">
        <path
          fill="#ffbe43"
          fill-rule="evenodd"
          d="M8 0h4v3h3V1h2v2h2v2h-2v3h3v4h-3v3h2v2h-2v2h-2v-2h-3v3H8v-3H5v2H3v-2H1v-2h2v-3H0V8h3V5H1V3h2V1h2v2h3z M7 7v6h6V7z"
        />
      </svg>
      <span
        >{{ l.title }} <b>{{ done }}/5</b
        ><small><i v-for="n in 5" :key="n" :class="{ green: n <= done }" /></small
      ></span>
    </button>
    <nav>
      <button class="frame" :aria-label="l.sound" :aria-pressed="sound" @click="toggleSound">
        <svg viewBox="0 0 22 20" width="24">
          <path fill="currentColor" d="M1 7h4V5h3V3h3v14H8v-2H5v-2H1z" />
          <path
            v-if="sound"
            stroke="currentColor"
            stroke-width="2"
            fill="none"
            d="M14 6v8m3-11v3h2v8h-2v3"
          />
          <path v-else stroke="#ff745b" stroke-width="2" d="m14 7 6 6m0-6-6 6" />
        </svg>
      </button>
      <button class="frame" :aria-label="l.lang" @click="russian = !russian">
        {{ russian ? 'RU' : 'EN' }}
      </button>
      <button class="frame" :aria-label="l.help" @click="panel = 'help'">?</button>
    </nav>
  </header>
  <div v-if="showPan && !panel && !message && width / scale < 660" class="pan">‹ {{ l.pan }} ›</div>
  <div v-if="!panel" class="zoom">
    <button class="frame" :disabled="zoom >= 3.5" :aria-label="l.zoom" @click="magnify(1.35)">+</button
    ><button class="frame" :disabled="zoom <= 1" :aria-label="l.out" @click="magnify(1 / 1.35)">
      −
    </button>
  </div>
  <div v-show="panel" class="shade" :class="panel" @click.self="close">
    <canvas v-show="panel === 'win'" ref="fx" class="fx" />
    <section v-if="panel && panel !== 'win'" role="dialog" class="frame">
      <button class="exit" :aria-label="l.close" @click="close">×</button>
      <template v-if="panel === 'machine'">
        <h2>{{ l.machines[active] }}</h2>
        <div class="console" role="status">
          <div class="report" v-for="i in faults" :key="i">
            <svg aria-hidden="true" viewBox="0 0 16 14">
              <path fill="#ffb049" d="M7 0h2v2h1v2h1v2h1v2h1v2h1v2h1v2H1v-2h1v-2h1V8h1V6h1V4h1V2h1z" />
              <path fill="#321425" d="M7 4h2v5H7zm0 6h2v2H7z" />
            </svg>
            {{ l.faults[i] }}
          </div>
          <div v-if="!faults.length" class="ok">✓ {{ l.online }}</div>
        </div>
        <div class="hinges">{{ l.hatch }}</div>
        <Hatch
          :machine="active"
          :faults="faults"
          :names="l.parts"
          :reports="l.faults"
          :label="l.hatch"
          @repair="repair"
        />
        <div class="feedback" aria-live="polite">
          {{ message || (faults.length ? (selected < 0 ? l.select : l.target) : '') }}
        </div>
      </template>
      <template v-if="panel === 'list'">
        <h2>{{ l.title }} {{ done }}/5</h2>
        <button v-for="(name, i) in l.machines" :key="i" class="row" @click="locateMachine(i)">
          <b :class="{ ok: !run.faults[i]?.length }">{{ run.faults[i]?.length ? '!' : '✓' }}</b>{{
            name
          }}
        </button>
      </template>
      <template v-if="panel === 'help'">
        <h2>{{ l.help }}</h2>
        <p v-for="line in l.guide" :key="line">{{ line }}</p>
        <button class="action" @click="panel = 'reset'">{{ l.restart }}</button>
      </template>
      <template v-if="panel === 'reset'">
        <p>{{ l.confirm }}</p>
        <button class="action" @click="close">{{ l.cancel }}</button>
        <button class="action" @click="restart">{{ l.restart }}</button>
      </template>
    </section>
    <div v-else-if="panel === 'win'" class="victory">
      <h1>ULTRA</h1>
      <h2>{{ l.win }}</h2>
      <button class="frame action" @click="restart">{{ l.again }}</button><button
        class="frame action"
        @click="close"
      >
        {{ l.back }}
      </button>
    </div>
  </div>

  <footer v-if="!panel || panel === 'machine'">
    <output v-if="message && !panel" class="hint">{{ message }}</output>
    <div class="bar frame" :aria-label="l.toolsLabel">
      <button
        v-for="(name, i) in l.tools"
        :key="i"
        :aria-label="name"
        :title="name"
        :class="{ empty: !run.found[i], chosen: selected === i }"
        :aria-pressed="selected === i"
        @click="choose(i)"
      >
        <img :src="icons[i]" /><sub>{{ i + 1 }}</sub>
      </button>
    </div>
  </footer>
</template>
