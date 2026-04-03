<script setup lang="ts">
import { createNewGame, generateGameId } from '~/lib/game.factory'

const id = generateGameId()
const game = createNewGame()
localStorage.setItem(`railrider:game:${id}`, JSON.stringify(game))
await navigateTo(`/game/${id}/round/0/player/0`, { replace: true })
</script>

<template>
  <div>Creating new game...</div>
</template>
