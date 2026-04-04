<script setup lang="ts">
import type { Railroad, RAILROAD_IDX } from '~/lib/game.types'
import { RAILROAD_CSS_COLORS } from '~/lib/colors'

const props = defineProps<{
  rides: Record<RAILROAD_IDX, number>
  railroads: Railroad[]
}>()

const emit = defineEmits<{
  updateRide: [railroadIdx: RAILROAD_IDX, value: number]
}>()

function getRideValue(idx: RAILROAD_IDX): number {
  return props.rides[idx] || 0
}

function setRideValue(idx: RAILROAD_IDX, event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value, 10)
  emit('updateRide', idx, value)
}

const TRAIN_OUTLINE = '#8B7355'
const TRAIN_OUTLINE_WIDTH = 8

function trainThumbSvg(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="100 100 600 260" width="72" height="48"><path d="M 235 120 A 5 5 0 0 1 240 120 L 295 120 A 5 5 0 0 1 300 125 L 290 145 L 290 170 A 10 10 0 0 0 300 180 L 340 180 A 10 10 0 0 0 350 170 A 40 40 0 0 1 430 170 A 10 10 0 0 0 440 180 L 460 180 A 5 5 0 0 0 465 175 L 465 160 A 10 10 0 0 1 475 150 L 495 150 A 10 10 0 0 1 505 160 L 505 175 A 5 5 0 0 0 510 180 L 530 180 A 10 10 0 0 0 540 170 L 540 140 A 10 10 0 0 1 550 130 L 650 130 A 10 10 0 0 1 660 140 L 660 160 A 5 5 0 0 0 665 165 A 55 55 0 0 0 665 265 A 5 5 0 0 0 660 270 L 655 285 A 5 5 0 0 0 658 292 L 680 310 A 5 5 0 0 1 678 318 L 645 315 A 10 10 0 0 0 635 320 A 65 65 0 0 1 525 320 A 25 25 0 0 0 485 320 A 65 65 0 0 1 375 320 A 20 20 0 0 0 345 325 A 40 40 0 0 1 275 325 A 20 20 0 0 0 245 325 A 40 40 0 0 1 175 325 A 10 10 0 0 0 165 315 L 155 315 A 8 8 0 0 1 139 315 L 125 315 A 5 5 0 0 1 120 310 L 120 255 A 5 5 0 0 1 125 250 L 145 250 A 15 15 0 0 0 160 265 A 15 15 0 0 0 175 250 L 190 250 C 205 250 210 230 215 200 A 10 10 0 0 1 220 190 L 230 190 A 5 5 0 0 0 235 185 L 235 145 L 225 125 A 5 5 0 0 1 230 120 Z" fill="${color}" stroke="${TRAIN_OUTLINE}" stroke-width="${TRAIN_OUTLINE_WIDTH}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

function sliderStyle(color: string) {
  return {
    '--rr-color': color,
    '--train-thumb': trainThumbSvg(color),
  }
}
</script>

<template>
  <div class="ride-sliders" data-testid="ride-sliders">
    <div class="sliders-row">
      <div
        v-for="(rr, idx) in railroads"
        :key="idx"
        class="slider-column"
      >
        <span class="slider-value top">{{ getRideValue(idx) }}</span>
        <div class="slider-track">
          <input
            type="range"
            min="0"
            max="25"
            :value="getRideValue(idx)"
            :style="sliderStyle(RAILROAD_CSS_COLORS[rr.color])"
            :data-testid="`ride-slider-${idx}`"
            class="vertical-slider"
            @input="setRideValue(idx, $event)"
          />
        </div>
        <span class="slider-value bottom">{{ getRideValue(idx) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ride-sliders {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  padding: var(--space-lg);
  height: 100%;
}

.sliders-row {
  display: flex;
  justify-content: space-evenly;
  align-items: flex-end;
  height: 100%;
}

.slider-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  height: 100%;
}

.slider-value {
  font-weight: 700;
  font-size: 1.4rem;
  color: var(--text-dark);
  min-width: 2ch;
  text-align: center;
}

.slider-value.bottom {
  font-size: 1.2rem;
  color: var(--text-mid);
}

.slider-track {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.vertical-slider {
  writing-mode: vertical-lr;
  direction: rtl;
  appearance: none;
  -webkit-appearance: none;
  width: 48px;
  height: 100%;
  background: transparent;
  cursor: pointer;
  touch-action: none;
}

/* Track styling */
.vertical-slider::-webkit-slider-runnable-track {
  width: 6px;
  height: 100%;
  background: var(--board-brown-light);
  border-radius: 3px;
}

.vertical-slider::-moz-range-track {
  width: 6px;
  height: 100%;
  background: var(--board-brown-light);
  border-radius: 3px;
}

/* Thumb styling — train SVG */
.vertical-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 72px;
  height: 48px;
  border: none;
  border-radius: 0;
  background: var(--train-thumb) no-repeat center / contain;
  cursor: grab;
  margin-left: -33px;
}

.vertical-slider::-moz-range-thumb {
  width: 72px;
  height: 48px;
  border: none;
  border-radius: 0;
  background: var(--train-thumb) no-repeat center / contain;
  cursor: grab;
}

.vertical-slider:active::-webkit-slider-thumb {
  cursor: grabbing;
}

.vertical-slider:active::-moz-range-thumb {
  cursor: grabbing;
}

@media (max-width: 768px) {
  .ride-sliders {
    padding: var(--space-sm);
  }

  .slider-value.bottom {
    display: none;
  }

  .slider-track {
    min-height: 120px;
  }

  .vertical-slider {
    width: 36px;
  }

  .vertical-slider::-webkit-slider-thumb {
    width: 48px;
    height: 32px;
    margin-left: -21px;
  }

  .vertical-slider::-moz-range-thumb {
    width: 48px;
    height: 32px;
  }
}
</style>
