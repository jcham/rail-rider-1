<script setup lang="ts">
import { createNewGame, generateGameId } from '~/lib/game.factory'

definePageMeta({
  middleware: [
    function () {
      const id = generateGameId()
      const game = createNewGame()
      localStorage.setItem(`railrider:game:${id}`, JSON.stringify(game))
      return navigateTo(`/game/${id}/round/0/player/0`, { replace: true })
    },
  ],
})
</script>

<template>
  <div>Creating new game...</div>
</template>
