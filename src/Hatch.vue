<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { drawHatch, layouts } from './hatch'
const props = defineProps<{
  machine: number
  faults: number[]
  names: string[]
  reports: string[]
  label: string
}>()
const emit = defineEmits<{ repair: [part: number] }>()
const surface = ref<HTMLCanvasElement>()
const layout = computed(() => layouts[props.machine]!)
let frame = 0
onMounted(() => {
  const c = surface.value!.getContext('2d')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let last = -100
  function animate(t: number) {
    frame = requestAnimationFrame(animate)
    if (t - last < 65) return
    last = t
    drawHatch(c, props.machine, props.faults, reduce.matches ? 0.5 : t / 1000)
  }
  animate(0)
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>
<template>
  <div class="hatch" role="group" :aria-label="label">
    <canvas ref="surface" width="180" height="100" />
    <button
      v-for="[part, x, y] in layout"
      :key="part"
      class="part"
      :class="{ damaged: faults.includes(part) }"
      :aria-label="faults.includes(part) ? reports[part] : names[part]"
      :style="{ left: x / 1.8 + '%', top: y + '%' }"
      @click="emit('repair', part)"
    />
  </div>
</template>
<style scoped>
.hatch {
  position: relative;
  width: 100%;
  aspect-ratio: 1.8;
  background: #0c101b;
}
canvas {
  display: block;
  width: 100%;
}
.part {
  position: absolute;
  translate: -50% -50%;
  width: 26%;
  height: 38%;
  border: 2px solid transparent;
}
@media (hover: hover) {
  .part:hover {
    border-color: #fff3b99c;
    background: #fff4bc11;
  }
}
.part:focus-visible {
  outline: 2px solid #ffcc56;
}
.part:active {
  background: #fff3c52e;
}
</style>
