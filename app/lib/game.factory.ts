import type { Game } from './game.types'

export function generateGameId(): string {
  return Date.now().toString(36)
}

export function createNewGame(): Game {
  return {
    started_at: new Date(),
    players: [
      { color: 'pink' },
      { color: 'purple' },
      { color: 'blue' },
      { color: 'green' },
      { color: 'white' },
    ],
    railroads: [
      { color: 'crimson' },
      { color: 'cyan' },
      { color: 'orange' },
      { color: 'yellow' },
      { color: 'magenta' },
      { color: 'black' },
    ],
    rounds: [{ turns: {} }],
  }
}
