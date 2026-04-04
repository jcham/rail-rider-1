import type { Game, PLAYER_IDX, PlayerColor, RAILROAD_IDX, ROUND_IDX } from "./game.types"

const ALL_PLAYER_COLORS: PlayerColor[] = ['pink', 'purple', 'blue', 'green', 'white']

export function setPlayerCount(game: Game, target: number) {
  const current = game.players.length
  if (target === current) return

  if (target > current) {
    for (let i = current; i < target; i++) {
      const usedColors = game.players.map(p => p.color)
      const nextColor = ALL_PLAYER_COLORS.find(c => !usedColors.includes(c)) || ALL_PLAYER_COLORS[i % ALL_PLAYER_COLORS.length]!
      game.players.push({ color: nextColor })
    }
  } else {
    for (let i = current; i > target; i--) {
      const unnamedIdx = game.players.findIndex(p => !p.name)
      const removeIdx = unnamedIdx !== -1 ? unnamedIdx : game.players.length - 1
      game.players.splice(removeIdx, 1)

      for (const round of game.rounds) {
        const newTurns: typeof round.turns = {}
        for (const key in round.turns) {
          let idx = parseInt(key)
          if (idx === removeIdx) continue
          if (idx > removeIdx) idx--
          newTurns[idx] = round.turns[parseInt(key)]!
        }
        round.turns = newTurns
      }
    }
  }
}

export function calculateScoresOverRounds(game: Game): Record<PLAYER_IDX, number>[] {
  return game.rounds.map((_, roundIdx) => calculatePlayerScores(game, roundIdx, 0))
}

export function calculateRidesOverRounds(game: Game): Record<RAILROAD_IDX, number>[] {
  const result: Record<RAILROAD_IDX, number>[] = []
  const cumulative: Record<RAILROAD_IDX, number> = {}

  for (let r = 0; r < game.rounds.length; r++) {
    const round = game.rounds[r]
    if (round) {
      for (const t in round.turns) {
        const turn = round.turns[parseInt(t)]
        if (turn?.rides) {
          for (const ri in turn.rides) {
            const railroadIdx = parseInt(ri)
            cumulative[railroadIdx] = (cumulative[railroadIdx] || 0) + (turn.rides[railroadIdx] || 0)
          }
        }
      }
    }
    result.push({ ...cumulative })
  }
  return result
}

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
