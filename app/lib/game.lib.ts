import type { Game, PLAYER_IDX, RAILROAD_IDX, ROUND_IDX } from "./game.types"

export function calculatePlayerShares(game: Game, roundIdx: ROUND_IDX): Record<PLAYER_IDX, Record<RAILROAD_IDX, number>> {
  const shares: Record<PLAYER_IDX, Record<RAILROAD_IDX, number>> = {}

  // ---- Loop over all the previous and current rounds
  for (let r=0; r <= roundIdx; r++) {
    const round = game.rounds[r]
    if (!round) 
      continue
    
    // ---- Loop over all the actions in the round
    for (const t in round.turns) {
      const playerIdx = parseInt(t)
      const turn = round.turns[playerIdx]
      if (!turn) 
        continue

      if (turn.buy !== undefined) {
        shares[playerIdx] = shares[playerIdx] || {}
        shares[playerIdx][turn.buy] = (shares[playerIdx][turn.buy] || 0) + 1
      }
    }
  }
  return shares
}

export function calculatePlayerScores(game: Game, roundIdx: ROUND_IDX, playerIdx: PLAYER_IDX): Record<PLAYER_IDX, number> {
  const scores: Record<PLAYER_IDX, number> = {}
  function addScore(playerIdx: PLAYER_IDX, score: number) {
    scores[playerIdx] = (scores[playerIdx] || 0) + score
  }

  // ---- Loop over all the previous and current rounds
  for (let r=0; r <= roundIdx; r++) {
    const shares = calculatePlayerShares(game, r)
    const round = game.rounds[r]
    if (!round) 
      continue

    // ---- Go thru all the actions in the round
    for (const t in round.turns) {
      const playerIdx = parseInt(t)
      const turn = round.turns[playerIdx]
      if (!turn) 
        continue

      const { rides, bonuses } = turn

      // ---- Add up bonuses (for that player)
      if (bonuses) {
        for (const bonus of bonuses) {
          addScore(playerIdx, bonus.score)
        }
      }

      // ---- Add up all the rides
      let riderFee = 1  // White hex count starts at 1
      for (const r in rides) {
        const railroadIdx = parseInt(r)
        const rideCount = rides[railroadIdx] || 0
        riderFee += rideCount

        // ---- Pay out to each shareholder
        for (const p in shares) {
          const playerIdx = parseInt(p)
          const shareCount = shares[playerIdx]![railroadIdx] || 0
          addScore(playerIdx, shareCount * rideCount)
        }
      }

      // ---- Add up the rider fee
      addScore(playerIdx, riderFee)
    }
  }
  return scores
}
