import { z } from 'zod'

export const zGameIdx = z.number()
export const zPlayerIdx = z.number()
export const zRailroadIdx = z.number()
export const zRoundIdx = z.number()
export const zBonusIdx = z.number()

export const zPlayerColor = z.enum(['pink', 'purple', 'blue', 'green', 'white'])

export const zPlayer = z.object({
  name: z.string().optional(),
  color: zPlayerColor,
})

export const zRailroadColor = z.enum(['crimson', 'cyan', 'orange', 'yellow', 'magenta', 'black'])

export const zRailroad = z.object({
  color: zRailroadColor,
})

export const zBonus = z.object({
  title: z.string(),
  score: z.number(),
})

export const zRideCounts = z.record(zRailroadIdx, z.number())

export const zPlayerTurn = z.object({
  buy: zRailroadIdx.optional(),
  rides: zRideCounts.optional(),
  bonuses: z.array(zBonus).optional(),
})

export const zRound = z.object({
  turns: z.record(zPlayerIdx, zPlayerTurn),
})

export const zGame = z.object({
  started_at: z.coerce.date(),
  players: z.array(zPlayer),
  railroads: z.array(zRailroad),
  rounds: z.array(zRound),
})

// Inferred types
export type GAME_IDX = z.infer<typeof zGameIdx>
export type PLAYER_IDX = z.infer<typeof zPlayerIdx>
export type RAILROAD_IDX = z.infer<typeof zRailroadIdx>
export type ROUND_IDX = z.infer<typeof zRoundIdx>
export type PlayerColor = z.infer<typeof zPlayerColor>
export type Player = z.infer<typeof zPlayer>
export type RailroadColor = z.infer<typeof zRailroadColor>
export type Railroad = z.infer<typeof zRailroad>
export type Bonus = z.infer<typeof zBonus>
export type RideCounts = z.infer<typeof zRideCounts>
export type Round = z.infer<typeof zRound>
export type Game = z.infer<typeof zGame>

export const Railroads = [
  { color: 'crimson' },
  { color: 'cyan' },
  { color: 'orange' },
  { color: 'yellow' },
  { color: 'magenta' },
  { color: 'black' },
] as const

export const AVAILABLE_BONUSES: readonly Bonus[] = [
  { title: '$2 Chicago', score: 2 },
  { title: '$5 Denver', score: 5 },
  { title: '$5 Dallas', score: 5 },
  { title: '$5 Minneapolis', score: 5 },
  { title: '$5 Kansas City', score: 5 },
  { title: '$8 Transcontinental E ↔ W', score: 8 },
  { title: '$12 Transcontinental E ↔ W (city link)', score: 12 },
] as const