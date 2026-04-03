<script setup lang="ts">
const route = useRoute()
const gameId = route.params.id as string
const pathSegments = ((route.params.path as string[]) || [])

let roundIdx = 0
let playerIdx = 0

if (pathSegments[0] === 'round' && pathSegments[1] !== undefined) {
  roundIdx = parseInt(pathSegments[1], 10)
}
if (pathSegments[2] === 'player' && pathSegments[3] !== undefined) {
  playerIdx = parseInt(pathSegments[3], 10)
}

const canonicalPath = `/game/${gameId}/round/${roundIdx}/player/${playerIdx}`
if (route.path !== canonicalPath) {
  await navigateTo(canonicalPath, { replace: true })
}

const { game, isLoaded } = useGameState(gameId)
</script>

<template>
  <div v-if="isLoaded && game">
    <h1>Game {{ gameId }}</h1>
    <h2>Round {{ roundIdx }} / Player {{ playerIdx }}</h2>

    <h3>Player Info</h3>
    <pre>{{ game.players[playerIdx] }}</pre>

    <h3>Current Round</h3>
    <pre>{{ game.rounds[roundIdx] }}</pre>

    <h3>Player Actions</h3>
    <pre>{{ JSON.stringify(game.rounds[roundIdx]?.turns[playerIdx] ?? null, null, 2) }}</pre>
  </div>
  <div v-else-if="isLoaded">
    <p>Game not found.</p>
  </div>
  <div v-else>
    <p>Loading game...</p>
  </div>
</template>
