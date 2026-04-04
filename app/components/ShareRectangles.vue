<script setup lang="ts">
import type { Railroad, RAILROAD_IDX } from '~/lib/game.types'
import { RAILROAD_CSS_COLORS } from '~/lib/colors'

const props = defineProps<{
  railroads: Railroad[]
  shares: Record<RAILROAD_IDX, number>
  currentBuy: RAILROAD_IDX | undefined
}>()

const emit = defineEmits<{
  buy: [railroadIdx: RAILROAD_IDX]
}>()
</script>

<template>
  <div class="share-rects" data-testid="share-rectangles">    
    <span class="share-label">Shares:</span>
    <button
      v-for="(rr, idx) in railroads"
      :key="idx"
      :class="['share-rect', { bought: currentBuy === idx }]"
      :style="{ borderColor: RAILROAD_CSS_COLORS[rr.color], background: currentBuy === idx ? RAILROAD_CSS_COLORS[rr.color] + '30' : 'transparent' }"
      :data-testid="`share-rect-${idx}`"
      @click="emit('buy', idx)"
    >
      <span class="share-count">{{ shares[idx] || 0 }} {{ currentBuy === idx ? "+ 1" : null }}</span>
    </button>
  </div>
</template>

<style scoped>
.share-rects {
  display: flex;
  align-items: center;
  gap: 2px;
}

.share-rect {
  flex: 1;
  height: 30px;
  border: 2px solid;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-dark);
  cursor: pointer;
  transition: all 0.12s;
  background: transparent;
}

.share-label {
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-mid);
  margin-right: var(--space-xs);
}

.share-rect:hover {
  transform: scale(1.1);
}

.share-rect.bought {
  box-shadow: 0 0 0 1px currentColor;
  font-weight: 800;
}

.share-count {
  line-height: 1;
}
</style>
