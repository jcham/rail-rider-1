import { describe, it, expect } from 'vitest'
import type { Game } from "./game.types";
import { calculatePlayerScores } from "./game.lib";

const gameA: Game = {
  started_at: new Date('2026-01-01'),
  players: [
    { name: 'Miss Piggy', color: 'pink' },
    { name: 'Gonzo', color: 'purple' },
    { name: 'Kermit', color: 'green' },
  ],
  railroads: [
    { color: 'crimson' },
    { color: 'cyan' },
    { color: 'orange' },
    { color: 'yellow' },
    { color: 'magenta' },
    { color: 'black' },
  ],
  rounds: [
    // ---- Round 0
    {
      turns: {
        0: { buy: 0, rides: { 0: 3, 1: 2 } },
        1: { buy: 1, rides: { 0: 1, 1: 5 }, bonuses: [{ title: 'Bonus 1', score: 100 }] },
        2: { buy: 0, rides: { 0: 2, 1: 3, 2: 1, 3: 4 } },
      },
    },
    // ---- Round 1
    {
      turns: {
        0: { buy: 2, rides: { 0: 1, 1: 2, 2: 3 } },
        1: { buy: 0, rides: { 0: 4, 1: 5, 2: 6 } },
        2: { buy: 0, rides: { 0: 7, 1: 8, 2: 9 } },
      },
    },
    // ---- Round 2
    {
      turns: {
        0: { buy: 1, rides: { 0: 10, 1: 11, 2: 12 } },
        1: { buy: 0, rides: { 0: 13, 1: 14, 2: 15 } },
        2: { buy: 3, rides: { 0: 16, 1: 17, 2: 18, 3: 19 }, bonuses: [{ title: 'Bonus 2', score: 200 }] },
      },
    },
  ],
}

describe('calculatePlayerScores', () => {
  it('calculates scores after round 0', () => {
    const scores = calculatePlayerScores(gameA, 0, 0)
    // Shares: P0={0:1}, P1={1:1}, P2={0:1}
    // Shareholder payouts + bonuses + rider fees (1 + total rides per player)
    // P0: shares(3+1+2) + riderFee(6) = 12
    // P1: shares(2+5+3) + bonus(100) + riderFee(7) = 117
    // P2: shares(3+1+2) + riderFee(11) = 17
    expect(scores).toEqual({ 0: 12, 1: 117, 2: 17 })
  })

  it('calculates scores after round 1', () => {
    const scores = calculatePlayerScores(gameA, 1, 0)
    // Shares: P0={0:1,2:1}, P1={1:1,0:1}, P2={0:2}
    // Shareholder payouts + rider fees
    // P0: shares(1+3+4+6+7+9) + riderFee(7) = 37
    // P1: shares(1+2+4+5+7+8) + riderFee(16) = 43
    // P2: shares(2+8+14) + riderFee(25) = 49
    // Cumulative: P0=12+37=49, P1=117+43=160, P2=17+49=66
    expect(scores).toEqual({ 0: 49, 1: 160, 2: 66 })
  })

  it('calculates scores after round 2', () => {
    const scores = calculatePlayerScores(gameA, 2, 0)
    // Shares: P0={0:1,2:1,1:1}, P1={1:1,0:2}, P2={0:2,3:1}
    // Shareholder payouts + bonuses + rider fees
    // P0: shares(10+11+12+13+14+15+16+17+18) + riderFee(34) = 160
    // P1: shares(20+11+26+14+32+17) + riderFee(43) = 163
    // P2: shares(20+26+32+19) + bonus(200) + riderFee(71) = 368
    // Cumulative: P0=49+160=209, P1=160+163=323, P2=66+368=434
    expect(scores).toEqual({ 0: 209, 1: 323, 2: 434 })
  })

  it('calculates scores after round 3', () => {
    const scores = calculatePlayerScores(gameA, 3, 0)
    expect(scores).toEqual({ 0: 209, 1: 323, 2: 434 })
  })
})
