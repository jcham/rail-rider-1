<script setup lang="ts">
import type { Game, Player, PlayerColor } from '~/lib/game.types'

const ALL_COLORS: PlayerColor[] = ['pink', 'purple', 'blue', 'green', 'white']

const props = defineProps<{
  game: Game
}>()

const router = useRouter()

// Local draft state — not applied until Save
const draftCount = ref(props.game.players.length)

function setDraftCount(event: Event) {
  draftCount.value = parseInt((event.target as HTMLInputElement).value, 10)
}

function applyPlayerCount(game: Game, target: number) {
  const current = game.players.length
  if (target === current) return

  if (target > current) {
    for (let i = current; i < target; i++) {
      const usedColors = game.players.map(p => p.color)
      const nextColor = ALL_COLORS.find(c => !usedColors.includes(c)) || ALL_COLORS[i % ALL_COLORS.length]!
      game.players.push({ color: nextColor })
    }
  } else {
    for (let i = current; i > target; i--) {
      const unnamedIdx = game.players.findIndex(p => !p.name)
      const removeIdx = unnamedIdx !== -1 ? unnamedIdx : game.players.length - 1
      game.players.splice(removeIdx, 1)

      for (const round of game.rounds) {
        const newTurns: typeof round.turns = {}
        for (const key in round.turns) {
          let idx = parseInt(key)
          if (idx === removeIdx) continue
          if (idx > removeIdx) idx--
          newTurns[idx] = round.turns[parseInt(key)]!
        }
        round.turns = newTurns
      }
    }
  }
}

function save() {
  applyPlayerCount(props.game, draftCount.value)
  router.back()
}

function cancel() {
  router.back()
}
</script>

<template>
  <ModalOverlay>
    <h2 class="modal-title">Game Settings</h2>

    <div class="field">
      <label class="field-label">Players</label>
      <div class="slider-row">
        <span class="slider-value">{{ draftCount }}</span>
        <input
          type="range"
          min="2"
          max="5"
          :value="draftCount"
          class="player-slider"
          data-testid="player-count-slider"
          @input="setDraftCount"
        />
      </div>
    </div>

    <div class="button-row">
      <button class="btn btn-cancel" @click="cancel">Cancel</button>
      <button class="btn btn-save" @click="save">Save</button>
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
  margin-bottom: var(--space-sm);
}

.slider-row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.slider-value {
  font-weight: 700;
  font-size: 1.6rem;
  color: var(--text-dark);
  min-width: 1.5ch;
  text-align: center;
}

/* Horizontal player-count slider */
.player-slider {
  flex: 1;
  appearance: none;
  -webkit-appearance: none;
  height: 6px;
  background: var(--board-brown-light);
  border-radius: 3px;
  cursor: pointer;
}

.player-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--board-brown);
  border: 4px solid var(--board-cream);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  cursor: grab;
}

.player-slider::-moz-range-thumb {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--board-brown);
  border: 4px solid var(--board-cream);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  cursor: grab;
}

.player-slider:active::-webkit-slider-thumb {
  cursor: grabbing;
}

.player-slider:active::-moz-range-thumb {
  cursor: grabbing;
}

.button-row {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
}

.btn {
  padding: var(--space-sm) var(--space-md);
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 2px solid var(--board-brown);
  cursor: pointer;
}

.btn-cancel {
  background: transparent;
  color: var(--text-mid);
  border-color: var(--board-brown-light);
}

.btn-cancel:hover {
  background: var(--board-tan);
}

.btn-save {
  background: var(--board-brown);
  color: var(--text-on-dark);
}

.btn-save:hover {
  background: var(--board-brown-light);
}
</style>
