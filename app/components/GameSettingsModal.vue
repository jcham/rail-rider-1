<script setup lang="ts">
import type { Game } from '~/lib/game.types'

defineProps<{
  game: Game
}>()
</script>

<template>
  <ModalOverlay>
    <h2 class="modal-title">Game Settings</h2>
    <p class="modal-placeholder">Game settings will be available here.</p>
  </ModalOverlay>
</template>

<style scoped>
.modal-title {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--text-dark);
  margin-bottom: var(--space-md);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.modal-placeholder {
  color: var(--text-mid);
  font-size: 0.9rem;
}
</style>
