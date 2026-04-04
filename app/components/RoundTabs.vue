<script setup lang="ts">
import type { ROUND_IDX, PLAYER_IDX } from '~/lib/game.types'

const props = defineProps<{
  gameId: string
  currentRoundIdx: ROUND_IDX
  currentPlayerIdx: PLAYER_IDX
  isTotals?: boolean
}>()

const nav = useGameNavigation(props.gameId)

const TOTAL_ROUNDS = 6
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
</script>

<template>
  <nav class="round-tabs" data-testid="round-tabs">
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
