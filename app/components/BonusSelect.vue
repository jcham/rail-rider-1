<script setup lang="ts">
import type { Bonus } from '~/lib/game.types'
import { AVAILABLE_BONUSES } from '~/lib/game.types'

const props = defineProps<{
  selectedBonuses: Bonus[]
}>()

const emit = defineEmits<{
  update: [bonuses: Bonus[]]
}>()

const isMobile = useIsMobile()
const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const dropdownStyle = ref({ top: '0px', left: '0px' })

const total = computed(() =>
  props.selectedBonuses.reduce((sum, b) => sum + b.score, 0)
)

function isSelected(bonus: Bonus): boolean {
  return props.selectedBonuses.some(b => b.title === bonus.title)
}

function toggle(bonus: Bonus) {
  if (isSelected(bonus)) {
    emit('update', props.selectedBonuses.filter(b => b.title !== bonus.title))
  } else {
    emit('update', [...props.selectedBonuses, bonus])
  }
}

function openDropdown() {
  if (isOpen.value) {
    isOpen.value = false
    return
  }
  if (triggerRef.value) {
    const rect = triggerRef.value.getBoundingClientRect()
    dropdownStyle.value = {
      top: `${rect.top}px`,
      left: `${rect.right + 6}px`,
    }
  }
  isOpen.value = true
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (target.closest('.bonus-select') || target.closest('.bonus-dropdown-portal') || target.closest('.bonus-modal-content')) return
  isOpen.value = false
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <div class="bonus-select" data-testid="bonus-select">
    <button ref="triggerRef" class="bonus-trigger" @click="openDropdown">
      <span class="bonus-label">Bonuses:</span>
      <span v-if="total > 0" class="bonus-total">${{ total }}</span>
      <span v-else class="bonus-total none">${{ total }}</span>
      <span class="chevron" :class="{ open: isOpen }">▾</span>
    </button>
    <Teleport to="body">
      <!-- Mobile: centered modal overlay -->
      <div v-if="isOpen && isMobile" class="bonus-modal-overlay" @click.self="isOpen = false">
        <div class="bonus-modal-content">
          <h3 class="bonus-modal-title">Bonuses</h3>
          <label
            v-for="bonus in AVAILABLE_BONUSES"
            :key="bonus.title"
            class="bonus-option"
            :class="{ selected: isSelected(bonus) }"
          >
            <input
              type="checkbox"
              :checked="isSelected(bonus)"
              @change="toggle(bonus)"
            />
            <span class="bonus-title">{{ bonus.title }}</span>
          </label>
          <button class="bonus-modal-done" @click="isOpen = false">Done</button>
        </div>
      </div>

      <!-- Desktop: positioned dropdown -->
      <div
        v-if="isOpen && !isMobile"
        class="bonus-dropdown-portal"
        :style="dropdownStyle"
      >
        <label
          v-for="bonus in AVAILABLE_BONUSES"
          :key="bonus.title"
          class="bonus-option"
          :class="{ selected: isSelected(bonus) }"
        >
          <input
            type="checkbox"
            :checked="isSelected(bonus)"
            @change="toggle(bonus)"
          />
          <span class="bonus-title">{{ bonus.title }}</span>
        </label>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.bonus-select {
  position: relative;
}

.bonus-trigger {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xs) 0;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--text-dark);
  cursor: pointer;
  width: 100%;
}

.bonus-label {
  color: var(--text-mid);
  font-size: 1rem;
  font-weight: 500;
}

.bonus-total {
  font-weight: 700;
  color: var(--score-positive);
}

.bonus-total.none {
  color: var(--text-light);
}

.chevron {
  margin-left: auto;
  font-size: 1rem;
  transition: transform 0.15s;
}

.chevron.open {
  transform: rotate(-90deg);
}
</style>

<style>
.bonus-dropdown-portal {
  position: fixed;
  width: 300px;
  background: var(--board-cream);
  border: 2px solid var(--board-brown-light);
  border-radius: 6px;
  padding: var(--space-xs) 0;
  z-index: 9998;
  box-shadow: 4px 4px 12px rgba(0,0,0,0.12);
}

.bonus-dropdown-portal .bonus-option {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xs) var(--space-md);
  cursor: pointer;
  font-size: 1.1rem;
  font-family: var(--font-family);
  color: var(--text-dark);
  transition: background 0.1s;
}

.bonus-dropdown-portal .bonus-option:hover {
  background: var(--board-tan);
}

.bonus-dropdown-portal .bonus-option.selected {
  font-weight: 600;
}

.bonus-dropdown-portal .bonus-option input[type="checkbox"] {
  accent-color: var(--board-brown);
}

.bonus-dropdown-portal .bonus-title {
  flex: 1;
}

/* Mobile modal */
.bonus-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bonus-modal-content {
  background: var(--board-cream);
  border: 2px solid var(--board-brown-light);
  border-radius: 12px;
  padding: var(--space-md);
  width: 85%;
  max-width: 340px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.bonus-modal-title {
  font-weight: 700;
  font-size: 1rem;
  color: var(--text-dark);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: var(--space-sm);
}

.bonus-modal-content .bonus-option {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xs) 0;
  cursor: pointer;
  font-size: 1rem;
  font-family: var(--font-family);
  color: var(--text-dark);
}

.bonus-modal-content .bonus-option.selected {
  font-weight: 600;
}

.bonus-modal-content .bonus-option input[type="checkbox"] {
  accent-color: var(--board-brown);
}

.bonus-modal-content .bonus-title {
  flex: 1;
}

.bonus-modal-done {
  display: block;
  width: 100%;
  margin-top: var(--space-md);
  padding: var(--space-sm);
  background: var(--board-brown);
  color: var(--text-on-dark);
  border: none;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
}

.bonus-modal-done:hover {
  background: var(--board-brown-light);
}
</style>
