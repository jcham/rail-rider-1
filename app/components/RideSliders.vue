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
</script>

<template>
  <div class="ride-sliders" data-testid="ride-sliders">
    <div class="sliders-row">
      <div
        v-for="(rr, idx) in railroads"
        :key="idx"
        class="slider-column"
      >
        <span class="slider-value">{{ getRideValue(idx) }}</span>
        <div class="slider-track">
          <input
            type="range"
            min="0"
            max="25"
            :value="getRideValue(idx)"
            :style="{ '--rr-color': RAILROAD_CSS_COLORS[rr.color] }"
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

/* Thumb styling — 2x bigger */
.vertical-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--rr-color, var(--board-brown));
  border: 2px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  cursor: grab;
  margin-left: -13px;
}

.vertical-slider::-moz-range-thumb {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--rr-color, var(--board-brown));
  border: 2px solid white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.25);
  cursor: grab;
}

.vertical-slider:active::-webkit-slider-thumb {
  cursor: grabbing;
}

.vertical-slider:active::-moz-range-thumb {
  cursor: grabbing;
}
</style>
