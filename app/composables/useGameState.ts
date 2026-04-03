import { ref, watch } from 'vue'
import { zGame, type Game } from '~/lib/game.types'

const STORAGE_PREFIX = 'railrider:game:'

export function useGameState(gameId: string) {
  const game = ref<Game | null>(null)
  const isLoaded = ref(false)

  const raw = localStorage.getItem(STORAGE_PREFIX + gameId)
  if (raw) {
    try {
      game.value = zGame.parse(JSON.parse(raw))
    } catch (e) {
      console.error('Failed to parse game state:', e)
    }
  }
  isLoaded.value = true

  watch(game, (val) => {
    if (val) {
      localStorage.setItem(STORAGE_PREFIX + gameId, JSON.stringify(val))
    }
  }, { deep: true })

  return { game, isLoaded }
}
