<script setup lang="ts">
import type { Game, PlayerColor } from '~/lib/game.types'
import { PLAYER_CSS_COLORS } from '~/lib/colors'

const props = defineProps<{
  game: Game
  playerIdx: number
}>()

const player = computed(() => props.game.players[props.playerIdx])
const COLORS: PlayerColor[] = ['pink', 'purple', 'blue', 'green', 'white']

function setName(event: Event) {
  const value = (event.target as HTMLInputElement).value
  const p = props.game.players[props.playerIdx]
  if (p) p.name = value || undefined
}

function setColor(color: PlayerColor) {
  const p = props.game.players[props.playerIdx]
  if (p) p.color = color
}
</script>

<template>
  <ModalOverlay>
    <h2 class="modal-title">Player Settings</h2>

    <div class="field">
      <label class="field-label">Player Name</label>
      <input
        type="text"
        class="field-input"
        :value="player?.name || ''"
        placeholder="Enter name..."
        data-testid="player-name-input"
        @input="setName"
      />
    </div>

    <div class="field">
      <label class="field-label">Color</label>
      <div class="color-swatches">
        <button
          v-for="c in COLORS"
          :key="c"
          :class="['swatch', { active: player?.color === c }]"
          :style="{ background: PLAYER_CSS_COLORS[c] }"
          :data-testid="`color-swatch-${c}`"
          @click="setColor(c)"
        />
      </div>
    </div>
  </ModalOverlay>
</template>

<style scoped>
.modal-title {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--text-dark);
  margin-bottom: var(--space-lg);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.field {
  margin-bottom: var(--space-md);
}

.field-label {
  display: block;
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-mid);
  margin-bottom: var(--space-xs);
}

.field-input {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  border: 2px solid var(--board-brown-light);
  background: white;
  font-size: 0.95rem;
  color: var(--text-dark);
}

.field-input:focus {
  outline: none;
  border-color: var(--board-brown);
}

.color-swatches {
  display: flex;
  gap: var(--space-sm);
}

.swatch {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 3px solid transparent;
  cursor: pointer;
  transition: transform 0.12s, border-color 0.12s;
}

.swatch:hover {
  transform: scale(1.1);
}

.swatch.active {
  border-color: var(--board-brown);
  box-shadow: 0 0 0 2px var(--board-cream), 0 0 0 4px var(--board-brown);
}
</style>
