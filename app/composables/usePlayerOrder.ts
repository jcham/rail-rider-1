import type { Game, ROUND_IDX, PLAYER_IDX } from '~/lib/game.types'
import { calculatePlayerScores } from '~/lib/game.lib'

function seededShuffle(length: number, seed: number): PLAYER_IDX[] {
  const indices = Array.from({ length }, (_, i) => i) as PLAYER_IDX[]
  // Simple deterministic shuffle using seed
  let s = seed
  for (let i = indices.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    const j = Math.abs(s) % (i + 1)
    ;[indices[i]!, indices[j]!] = [indices[j]!, indices[i]!]
  }
  return indices
}

export function usePlayerOrder(game: Game, roundIdx: ROUND_IDX): PLAYER_IDX[] {
  if (roundIdx === 0) {
    return seededShuffle(game.players.length, game.started_at.getTime())
  }
  const scores = calculatePlayerScores(game, roundIdx - 1, 0)
  return game.players
    .map((_, i) => i)
    .sort((a, b) => (scores[a] || 0) - (scores[b] || 0))
}
