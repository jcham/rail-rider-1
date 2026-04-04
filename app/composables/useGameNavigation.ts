import type { ROUND_IDX, PLAYER_IDX } from '~/lib/game.types'

export function useGameNavigation(gameId: string) {
  return {
    roundPlayerPath: (roundIdx: ROUND_IDX, playerIdx: PLAYER_IDX) =>
      `/game/${gameId}/round/${roundIdx}/player/${playerIdx}`,
    gameSettingsPath: () =>
      `/game/${gameId}/settings`,
    playerSettingsPath: (playerIdx: PLAYER_IDX) =>
      `/game/${gameId}/player/${playerIdx}/settings`,
    totalsPath: () =>
      `/game/${gameId}/totals`,
  }
}
