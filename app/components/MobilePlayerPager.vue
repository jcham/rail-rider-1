<script setup lang="ts">
import type { Game, PLAYER_IDX, ROUND_IDX, RAILROAD_IDX, Bonus } from '~/lib/game.types'
import { PLAYER_CSS_COLORS } from '~/lib/colors'

const props = defineProps<{
  game: Game
  roundIdx: ROUND_IDX
  currentPlayerIdx: PLAYER_IDX
  gameId: string
  playerOrder: PLAYER_IDX[]
  scores: Record<PLAYER_IDX, number>
  previousScores: Record<PLAYER_IDX, number>
  sharesBeforeRound: Record<PLAYER_IDX, Record<RAILROAD_IDX, number>>
}>()

const emit = defineEmits<{
  buy: [playerIdx: PLAYER_IDX, railroadIdx: RAILROAD_IDX]
  updateBonuses: [playerIdx: PLAYER_IDX, bonuses: Bonus[]]
}>()

const nav = useGameNavigation(props.gameId)

const player = computed(() => props.game.players[props.currentPlayerIdx])
const playerName = computed(() => player.value?.name || `Player ${props.currentPlayerIdx + 1}`)
const cssColor = computed(() => PLAYER_CSS_COLORS[player.value?.color ?? 'white'])
const score = computed(() => props.scores[props.currentPlayerIdx] || 0)
const prevScore = computed(() => props.previousScores[props.currentPlayerIdx] || 0)
const delta = computed(() => score.value - prevScore.value)

const currentBuy = computed(() =>
  props.game.rounds[props.roundIdx]?.turns[props.currentPlayerIdx]?.buy
)
const currentBonuses = computed(() =>
  props.game.rounds[props.roundIdx]?.turns[props.currentPlayerIdx]?.bonuses ?? []
)
const shares = computed(() =>
  props.sharesBeforeRound[props.currentPlayerIdx] || {}
)

const orderPosition = computed(() =>
  props.playerOrder.indexOf(props.currentPlayerIdx)
)
const canGoLeft = computed(() => orderPosition.value > 0)
const canGoRight = computed(() => orderPosition.value < props.playerOrder.length - 1)

function goLeft() {
  if (!canGoLeft.value) return
  const prevIdx = props.playerOrder[orderPosition.value - 1]!
  navigateTo(nav.roundPlayerPath(props.roundIdx, prevIdx))
}

function goRight() {
  if (!canGoRight.value) return
  const nextIdx = props.playerOrder[orderPosition.value + 1]!
  navigateTo(nav.roundPlayerPath(props.roundIdx, nextIdx))
}

function handleBuy(railroadIdx: RAILROAD_IDX) {
  emit('buy', props.currentPlayerIdx, railroadIdx)
}
</script>

<template>
  <div class="mobile-player-pager">
    <!-- Player name + score row -->
    <div class="player-strip" :style="{ background: cssColor }">
      <button class="pager-arrow" :disabled="!canGoLeft" @click="goLeft">◀</button>
      <div class="player-info">
        <NuxtLink
          :to="nav.playerSettingsPath(currentPlayerIdx)"
          class="player-name"
        >{{ playerName }}</NuxtLink>
        <span class="player-score">
          ${{ prevScore }}
          <span class="score-delta" :class="{ positive: delta > 0 }">
            {{ delta >= 0 ? '+' : '' }}${{ delta }}
          </span>
        </span>
      </div>
      <button class="pager-arrow" :disabled="!canGoRight" @click="goRight">▶</button>
    </div>

    <!-- Shares -->
    <div class="shares-strip">
      <ShareRectangles
        :railroads="game.railroads"
        :shares="shares"
        :current-buy="currentBuy"
        @buy="handleBuy"
      />
    </div>

    <!-- Bonuses -->
    <div class="bonus-strip">
      <BonusSelect
        :selected-bonuses="currentBonuses"
        @update="(bonuses) => emit('updateBonuses', currentPlayerIdx, bonuses)"
      />
    </div>
  </div>
</template>

<style scoped>
.mobile-player-pager {
  display: flex;
  flex-direction: column;
}

.player-strip {
  display: flex;
  align-items: center;
  padding: 0;
}

.pager-arrow {
  font-size: 1.2rem;
  color: var(--text-dark);
  background: none;
  border: none;
  padding: var(--space-sm) var(--space-sm);
  cursor: pointer;
}

.pager-arrow:disabled {
  opacity: 0.3;
  cursor: default;
}

.player-info {
  flex: 1;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: var(--space-sm) 0;
}

.player-name {
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-dark);
  text-decoration: underline;
  text-decoration-style: dotted;
  text-underline-offset: 3px;
}

.player-score {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-dark);
  white-space: nowrap;
}

.score-delta {
  font-weight: 600;
  font-size: 1.4rem;
  color: var(--text-light);
}

.score-delta.positive {
  color: var(--score-positive);
}

.shares-strip {
  padding: var(--space-xs) var(--space-sm);
  background: var(--board-cream);
}

.bonus-strip {
  padding: var(--space-xs) var(--space-sm);
  background: var(--board-tan);
  border-top: 1px solid var(--board-bg-dark);
}
</style>
