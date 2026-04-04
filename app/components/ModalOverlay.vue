<script setup lang="ts">
const router = useRouter()

function close() {
  router.back()
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" data-testid="modal-backdrop" @click.self="close">
      <div class="modal-content" data-testid="modal-content">
        <button class="modal-close" @click="close" aria-label="Close">×</button>
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--board-cream);
  border: 3px solid var(--board-brown);
  padding: var(--space-xl);
  min-width: 320px;
  max-width: 480px;
  position: relative;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-close {
  position: absolute;
  top: var(--space-sm);
  right: var(--space-sm);
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-mid);
  line-height: 1;
  padding: var(--space-xs);
}

.modal-close:hover {
  color: var(--text-dark);
}
</style>
