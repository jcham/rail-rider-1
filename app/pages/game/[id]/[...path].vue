<script setup lang="ts">
import { calculatePlayerShares, calculatePlayerScores } from '~/lib/game.lib'
import type { PLAYER_IDX, ROUND_IDX, RAILROAD_IDX, Bonus } from '~/lib/game.types'

const isMobile = useIsMobile()

definePageMeta({
  middleware: [
    function (to) {
      const gameId = to.params.id as string
      const pathSegments = ((to.params.path as string[]) || [])

      // Only redirect for round views (not totals, settings, or player-settings)
      const isTotals = pathSegments[0] === 'totals'
      const isSettings = pathSegments[0] === 'settings'
      const isPlayerSettings = pathSegments[0] === 'player' && pathSegments[2] === 'settings'
      const isRound = pathSegments[0] === 'round'

      if (isTotals || isSettings || isPlayerSettings) return

      let roundIdx = 0
      let playerIdx = 0
      if (isRound) {
        roundIdx = parseInt(pathSegments[1] || '0', 10)
        playerIdx = pathSegments[2] === 'player' ? parseInt(pathSegments[3] || '0', 10) : 0
      }

      const canonicalPath = `/game/${gameId}/round/${roundIdx}/player/${playerIdx}`
      if (to.path !== canonicalPath) {
        return navigateTo(canonicalPath, { replace: true })
      }
    },
  ],
})

const route = useRoute()
const gameId = route.params.id as string
const pathSegments = ((route.params.path as string[]) || [])

// --- Route parsing ---
let roundIdx: ROUND_IDX = 0
let playerIdx: PLAYER_IDX = 0
let modal: 'game-settings' | 'player-settings' | null = null
let modalPlayerIdx: PLAYER_IDX = 0
let view: 'round' | 'totals' = 'round'

if (pathSegments[0] === 'totals') {
  view = 'totals'
} else if (pathSegments[0] === 'settings') {
  modal = 'game-settings'
} else if (pathSegments[0] === 'player' && pathSegments[2] === 'settings') {
  modal = 'player-settings'
  modalPlayerIdx = parseInt(pathSegments[1] || '0', 10)
} else if (pathSegments[0] === 'round') {
  roundIdx = parseInt(pathSegments[1] || '0', 10)
  if (pathSegments[2] === 'player') {
    playerIdx = parseInt(pathSegments[3] || '0', 10)
  }
}

// For modal routes, restore last round/player from localStorage
const LAST_KEY = `railrider:last:${gameId}`
if (modal) {
  try {
    const last = JSON.parse(localStorage.getItem(LAST_KEY) || '{}')
    roundIdx = last.roundIdx ?? 0
    playerIdx = last.playerIdx ?? 0
  } catch {}
} else if (view !== 'totals') {
  localStorage.setItem(LAST_KEY, JSON.stringify({ roundIdx, playerIdx }))
}

// --- Game state ---
const { game, isLoaded } = useGameState(gameId)

// --- Computed values (only valid when game is loaded) ---
const playerOrder = computed(() => {
  if (!game.value) return []
  return usePlayerOrder(game.value, roundIdx)
})

const sharesBeforeRound = computed(() => {
  if (!game.value) return {}
  return roundIdx > 0 ? calculatePlayerShares(game.value, roundIdx - 1) : {}
})

const scores = computed(() => {
  if (!game.value) return {}
  return calculatePlayerScores(game.value, roundIdx, 0)
})

const previousScores = computed(() => {
  if (!game.value) return {}
  return roundIdx > 0 ? calculatePlayerScores(game.value, roundIdx - 1, 0) : {}
})

// --- Ensure turn structure exists ---
function ensureTurn(pIdx: PLAYER_IDX) {
  if (!game.value) return
  // Fill in any missing intermediate rounds
  for (let i = game.value.rounds.length; i <= roundIdx; i++) {
    game.value.rounds[i] = { turns: {} }
  }
  const round = game.value.rounds[roundIdx]!
  if (!round.turns[pIdx]) {
    round.turns[pIdx] = {}
  }
}

// --- Ensure current player turn exists on load ---
watchEffect(() => {
  if (game.value) ensureTurn(playerIdx)
})

const currentTurn = computed(() => {
  if (!game.value) return null
  return game.value.rounds[roundIdx]?.turns[playerIdx] ?? null
})

const currentRides = computed(() => {
  return currentTurn.value?.rides ?? {}
})

// --- Handlers ---
function handleBuy(pIdx: PLAYER_IDX, railroadIdx: RAILROAD_IDX) {
  if (!game.value) return
  ensureTurn(pIdx)
  const turn = game.value.rounds[roundIdx]!.turns[pIdx]!
  // Toggle: click same railroad again to deselect
  turn.buy = turn.buy === railroadIdx ? undefined : railroadIdx
}

function handleUpdateRide(railroadIdx: RAILROAD_IDX, value: number) {
  if (!game.value) return
  ensureTurn(playerIdx)
  const turn = game.value.rounds[roundIdx]!.turns[playerIdx]!
  if (!turn.rides) turn.rides = {}
  if (value === 0) {
    delete turn.rides[railroadIdx]
  } else {
    turn.rides[railroadIdx] = value
  }
}

function handleUpdateBonuses(pIdx: PLAYER_IDX, bonuses: Bonus[]) {
  if (!game.value) return
  ensureTurn(pIdx)
  const turn = game.value.rounds[roundIdx]!.turns[pIdx]!
  turn.bonuses = bonuses.length > 0 ? bonuses : undefined
}
</script>

<template>
  <div v-if="isLoaded && game" class="game-layout">
    <GameHeader
      :game-id="gameId"
      :started-at="game.started_at"
    />

    <RoundTabs
      :game-id="gameId"
      :current-round-idx="roundIdx"
      :current-player-idx="playerIdx"
      :is-totals="view === 'totals'"
    />

    <TotalsCharts v-if="view === 'totals'" :game="game" />

    <!-- Mobile layout -->
    <template v-else-if="isMobile">
      <MobilePlayerPager
        :game="game"
        :round-idx="roundIdx"
        :current-player-idx="playerIdx"
        :game-id="gameId"
        :player-order="playerOrder"
        :scores="scores"
        :previous-scores="previousScores"
        :shares-before-round="sharesBeforeRound"
        @buy="handleBuy"
        @update-bonuses="handleUpdateBonuses"
      />
      <main class="game-main mobile">
        <RideSliders
          :rides="currentRides"
          :railroads="game.railroads"
          @update-ride="handleUpdateRide"
        />
      </main>
    </template>

    <!-- Desktop layout -->
    <div v-else class="game-body">
      <PlayerList
        :game="game"
        :round-idx="roundIdx"
        :current-player-idx="playerIdx"
        :game-id="gameId"
        :player-order="playerOrder"
        :scores="scores"
        :previous-scores="previousScores"
        :shares-before-round="sharesBeforeRound"
        @buy="handleBuy"
        @update-bonuses="handleUpdateBonuses"
      />

      <main class="game-main">
        <RideSliders
          :rides="currentRides"
          :railroads="game.railroads"
          @update-ride="handleUpdateRide"
        />
      </main>
    </div>

    <!-- Route-based modals -->
    <GameSettingsModal v-if="modal === 'game-settings'" :game="game" />
    <PlayerSettingsModal v-if="modal === 'player-settings'" :game="game" :player-idx="modalPlayerIdx" />
  </div>

  <div v-else-if="isLoaded" class="not-found">
    <p>Game not found.</p>
    <NuxtLink to="/">Create a new game</NuxtLink>
  </div>

  <div v-else class="loading">
    <p>Loading game...</p>
  </div>
</template>

<style scoped>
.game-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  background: var(--board-bg);
}

.game-body {
  display: grid;
  grid-template-columns: 420px 1fr;
  flex: 1;
  overflow: hidden;
  border-bottom: 3px solid var(--board-brown-light);
}

.game-main {
  overflow: auto;
  background:
    linear-gradient(135deg, var(--board-bg) 0%, var(--board-bg-dark) 100%);
  display: flex;
  flex-direction: column;
  border-top: 3px solid var(--board-brown-light);
  border-left: 3px solid var(--board-brown-light);
}

.game-main.mobile {
  flex: 1;
  border-left: none;
  overflow: hidden;
}

.not-found,
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  gap: var(--space-md);
  font-size: 1.1rem;
  color: var(--text-mid);
}

.not-found a {
  color: var(--board-brown);
  font-weight: 600;
}
</style>
