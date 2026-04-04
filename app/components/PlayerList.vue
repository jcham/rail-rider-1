<script setup lang="ts">
import type { Game, PLAYER_IDX, ROUND_IDX, RAILROAD_IDX, Bonus } from '~/lib/game.types'

defineProps<{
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
</script>

<template>
  <aside class="player-list" data-testid="player-list">
    <PlayerRow
      v-for="pIdx in playerOrder"
      :key="pIdx"
      :game="game"
      :player-idx="pIdx"
      :round-idx="roundIdx"
      :game-id="gameId"
      :is-active="pIdx === currentPlayerIdx"
      :cumulative-score="scores[pIdx] || 0"
      :previous-score="previousScores[pIdx] || 0"
      :shares-before-round="sharesBeforeRound[pIdx] || {}"
      :railroads="game.railroads"
      @buy="(playerIdx, rrIdx) => emit('buy', playerIdx, rrIdx)"
      @update-bonuses="(playerIdx, bonuses) => emit('updateBonuses', playerIdx, bonuses)"
    />
  </aside>
</template>

<style scoped>
.player-list {
  overflow-y: auto;
  overflow-x: visible;
  background: var(--board-bg);
  position: relative;
  margin-left: 3px;
}
</style>
