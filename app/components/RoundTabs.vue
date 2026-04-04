<script setup lang="ts">
import type { ROUND_IDX, PLAYER_IDX } from '~/lib/game.types'

const props = defineProps<{
  gameId: string
  currentRoundIdx: ROUND_IDX
  currentPlayerIdx: PLAYER_IDX
  isTotals?: boolean
}>()

const isMobile = useIsMobile()
const nav = useGameNavigation(props.gameId)

const TOTAL_ROUNDS = 6
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

const currentLabel = computed(() => {
  if (props.isTotals) return 'TOTALS'
  return `ROUND ${ROMAN[props.currentRoundIdx]}`
})

function goLeft() {
  if (props.isTotals) {
    navigateTo(nav.roundPlayerPath(TOTAL_ROUNDS - 1, props.currentPlayerIdx))
  } else if (props.currentRoundIdx > 0) {
    navigateTo(nav.roundPlayerPath(props.currentRoundIdx - 1, props.currentPlayerIdx))
  }
}

function goRight() {
  if (props.isTotals) return
  if (props.currentRoundIdx < TOTAL_ROUNDS - 1) {
    navigateTo(nav.roundPlayerPath(props.currentRoundIdx + 1, props.currentPlayerIdx))
  } else {
    navigateTo(nav.totalsPath())
  }
}

const canGoLeft = computed(() => props.isTotals || props.currentRoundIdx > 0)
const canGoRight = computed(() => !props.isTotals)
</script>

<template>
  <!-- Mobile: pager -->
  <nav v-if="isMobile" class="round-pager" data-testid="round-tabs">
    <button
      class="pager-arrow"
      :disabled="!canGoLeft"
      @click="goLeft"
    >◀</button>
    <span class="pager-label">{{ currentLabel }}</span>
    <button
      class="pager-arrow"
      :disabled="!canGoRight"
      @click="goRight"
    >▶</button>
  </nav>

  <!-- Desktop: tabs -->
  <nav v-else class="round-tabs" data-testid="round-tabs">
    <span class="round-label">Round</span>
    <NuxtLink
      v-for="r in TOTAL_ROUNDS"
      :key="r - 1"
      :to="nav.roundPlayerPath(r - 1, currentPlayerIdx)"
      :class="['tab', { active: !isTotals && r - 1 === currentRoundIdx }]"
      :data-testid="`round-tab-${r - 1}`"
    >
      {{ ROMAN[r - 1] }}
    </NuxtLink>
    <NuxtLink
      :to="nav.totalsPath()"
      :class="['tab', 'tab-totals', { active: isTotals }]"
      data-testid="totals-tab"
    >
      TOTALS
    </NuxtLink>
  </nav>
</template>

<style scoped>
/* Mobile pager */
.round-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-xs) var(--space-sm);
  background: var(--board-bg-dark);
}

.pager-arrow {
  font-size: 1.2rem;
  color: var(--text-mid);
  background: none;
  border: none;
  padding: var(--space-xs) var(--space-sm);
  cursor: pointer;
}

.pager-arrow:disabled {
  opacity: 0.3;
  cursor: default;
}

.pager-label {
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: 0.1em;
  color: var(--text-dark);
}

/* Desktop tabs */
.round-tabs {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  padding: 0 var(--space-lg);
  padding-top: var(--space-sm);
  background: var(--board-bg-dark);
}

.round-label {
  font-weight: 600;
  font-size: 1.1rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-mid);
  margin-right: var(--space-sm);
  padding-bottom: var(--space-sm);
}

.tab {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 44px;
  border-radius: 10px 10px 0 0;
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text-mid);
  background: var(--board-bg-dark);
  border: none;
  text-decoration: none;
  transition: all 0.15s;
  position: relative;
}

.tab:hover:not(.active) {
  background: var(--board-tan);
}

.tab.active {
  background: var(--board-bg);
  color: var(--text-dark);
  font-weight: 800;
}

.tab-totals {
  width: auto;
  padding: 0 16px;
  font-size: 0.85rem;
  letter-spacing: 0.08em;
}
</style>
