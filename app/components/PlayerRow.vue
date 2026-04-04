<script setup lang="ts">
import type { Game, Railroad, PLAYER_IDX, ROUND_IDX, RAILROAD_IDX, Bonus } from '~/lib/game.types'
import { PLAYER_CSS_COLORS } from '~/lib/colors'

const props = defineProps<{
  game: Game
  playerIdx: PLAYER_IDX
  roundIdx: ROUND_IDX
  gameId: string
  isActive: boolean
  cumulativeScore: number
  previousScore: number
  sharesBeforeRound: Record<RAILROAD_IDX, number>
  railroads: Railroad[]
}>()

const emit = defineEmits<{
  buy: [playerIdx: PLAYER_IDX, railroadIdx: RAILROAD_IDX]
  updateBonuses: [playerIdx: PLAYER_IDX, bonuses: Bonus[]]
}>()

const nav = useGameNavigation(props.gameId)
const player = computed(() => props.game.players[props.playerIdx])
const playerName = computed(() => player.value?.name || `Player ${props.playerIdx + 1}`)
const delta = computed(() => props.cumulativeScore - props.previousScore)
const currentBuy = computed(() => props.game.rounds[props.roundIdx]?.turns[props.playerIdx]?.buy)
const currentBonuses = computed(() => {
  return props.game.rounds[props.roundIdx]?.turns[props.playerIdx]?.bonuses ?? []
})
const cssColor = computed(() => PLAYER_CSS_COLORS[player.value?.color ?? 'white'])

function handleBuy(railroadIdx: RAILROAD_IDX) {
  emit('buy', props.playerIdx, railroadIdx)
}

function selectPlayer() {
  console.log('selectPlayer', props.roundIdx, props.playerIdx)
  if (!props.isActive) {
    navigateTo(nav.roundPlayerPath(props.roundIdx, props.playerIdx))
  }
}
</script>

<template>
  <div
    :class="['player-row', { active: isActive }]"
    :data-testid="`player-row-${playerIdx}`"
    @click="selectPlayer"
  >
    <div class="player-info">
      <NuxtLink
        :to="nav.playerSettingsPath(playerIdx)"
        class="color-circle"
        :style="{ background: cssColor }"
        :data-testid="`player-color-${playerIdx}`"
        @click.stop
      >
        <span class="edit-icon">✎</span>
      </NuxtLink>
      <span class="player-name">{{ playerName }}</span>
      <span class="player-score">
        ${{ previousScore }}
        <span class="score-delta" :class="{ positive: delta > 0 }">
          ({{ delta >= 0 ? '+' : '' }}${{ delta }})
        </span>
      </span>
    </div>
    <div class="bonus-row">
      <BonusSelect
        :selected-bonuses="currentBonuses"
        @update="(bonuses) => emit('updateBonuses', playerIdx, bonuses)"
      />
    </div>
    <ShareRectangles
      :railroads="railroads"
      :shares="sharesBeforeRound"
      :current-buy="currentBuy"
      @buy="handleBuy"
    />
  </div>
</template>

<style scoped>
.player-row {
  padding: var(--space-sm) var(--space-md);
  transition: all 0.12s;
  position: relative;
  cursor: pointer;
  border: 3px solid transparent;
  border-right: none;
}

.player-row.active {
  background: var(--board-bg);
  border-color: var(--board-brown-light);
  border-right: none;
  border-radius: 12px 0 0 12px;
}

.player-row:hover:not(.active) {
  background: var(--board-bg-dark);
}

.player-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.color-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  flex-shrink: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  border: 2px solid rgba(0,0,0,0.15);
  transition: transform 0.12s;
}

.color-circle:hover {
  transform: scale(1.15);
}

.edit-icon {
  font-size: 0.9rem;
  color: white;
  text-shadow: 0 1px 2px rgba(0,0,0,0.5);
  opacity: 0;
  transition: opacity 0.12s;
}

.color-circle:hover .edit-icon {
  opacity: 1;
}

.player-name {
  font-weight: 600;
  font-size: 1.3rem;
  color: var(--text-dark);
}

.player-score {
  margin-left: auto;
  font-weight: 700;
  font-size: 1.3rem;
  color: var(--text-dark);
  white-space: nowrap;
}

.score-delta {
  font-weight: 500;
  font-size: 1.1rem;
  color: var(--text-light);
}

.score-delta.positive {
  color: var(--score-positive);
}

.bonus-row {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--space-xs);
}
</style>
