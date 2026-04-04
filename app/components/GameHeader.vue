<script setup lang="ts">
import { createNewGame, generateGameId } from '~/lib/game.factory'

const props = defineProps<{
  gameId: string
  startedAt: Date
}>()

const isMobile = useIsMobile()
const nav = useGameNavigation(props.gameId)

function handleNewGame(e: Event) {
  (e.target as HTMLElement)?.blur()
  if (!confirm('Start a new game?')) return
  const id = generateGameId()
  const game = createNewGame()
  localStorage.setItem(`railrider:game:${id}`, JSON.stringify(game))
  navigateTo(`/game/${id}/round/0/player/0`)
}

const formattedDate = computed(() => {
  const d = new Date(props.startedAt)
  return d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
})
</script>

<template>
  <header class="game-header">
    <!-- Mobile layout -->
    <template v-if="isMobile">
      <button class="btn btn-icon mobile-settings" @click="navigateTo(nav.gameSettingsPath())" aria-label="Game settings">
        ⚙
      </button>
      <h1 class="title mobile-title">RIDE THE RAILS</h1>
      <button class="btn btn-icon mobile-new" @click="handleNewGame" aria-label="New game">
        +
      </button>
    </template>

    <!-- Desktop layout -->
    <template v-else>
      <div class="header-left">
        <h1 class="title">RIDE THE RAILS</h1>
        <span class="subtitle">Game started on {{ formattedDate }}</span>
      </div>
      <div class="header-right">
        <button class="btn btn-new" @click="handleNewGame">NEW GAME</button>
        <button class="btn btn-icon" @click="navigateTo(nav.gameSettingsPath())" aria-label="Game settings">
          ⚙
        </button>
      </div>
    </template>
  </header>
</template>

<style scoped>
.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-lg) var(--space-xl);
  background: var(--board-brown);
  border-radius: 0 var(--space-lg) 0 0;
}

.title {
  font-size: 2.4rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  color: var(--board-cream);
  text-transform: uppercase;
}

.mobile-title {
  font-size: 1.2rem;
  text-align: center;
  flex: 1;
}

.subtitle {
  font-size: 1rem;
  font-weight: 300;
  color: var(--text-on-dark);
  opacity: 0.7;
  display: block;
  margin-top: 2px;
}

.header-right {
  display: flex;
  gap: var(--space-sm);
  align-items: center;
}

.btn {
  font-weight: 600;
  font-size: 0.9rem;
  letter-spacing: 0.08em;
  border: 2px solid var(--board-cream);
  background: transparent;
  color: var(--board-cream);
  padding: var(--space-sm) var(--space-lg);
  text-transform: uppercase;
  transition: background 0.15s, color 0.15s;
}

@media (hover: hover) {
  .btn:hover {
    background: var(--board-cream);
    color: var(--board-brown);
  }
}

.btn-icon {
  font-size: 1.6rem;
  padding: var(--space-xs) var(--space-sm);
  border: none;
  background: transparent;
  color: var(--board-cream);
  opacity: 0.8;
}

@media (hover: hover) {
  .btn-icon:hover {
    opacity: 1;
  }
}

.mobile-settings {
  font-size: 1.3rem;
  width: 36px;
}

.mobile-new {
  font-size: 1.6rem;
  font-weight: 300;
  width: 36px;
}

@media (max-width: 768px) {
  .game-header {
    padding: var(--space-sm) var(--space-sm);
    border-radius: 0;
  }
}
</style>
