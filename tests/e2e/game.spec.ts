import { test, expect } from '@playwright/test'

const GAME_ID = 'testgame1'
const BASE = `/game/${GAME_ID}/round/0/player/0`

// A game fixture with known data for score verification
const gameA = {
  started_at: '2026-01-01T00:00:00.000Z',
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
    {
      turns: {
        0: { buy: 0, rides: { 0: 3, 1: 2 } },
        1: { buy: 1, rides: { 0: 1, 1: 5 }, bonuses: [{ title: 'Bonus 1', score: 100 }] },
        2: { buy: 0, rides: { 0: 2, 1: 3, 2: 1, 3: 4 } },
      },
    },
    {
      turns: {
        0: { buy: 2, rides: { 0: 1, 1: 2, 2: 3 } },
        1: { buy: 0, rides: { 0: 4, 1: 5, 2: 6 } },
        2: { buy: 0, rides: { 0: 7, 1: 8, 2: 9 } },
      },
    },
    {
      turns: {
        0: { buy: 1, rides: { 0: 10, 1: 11, 2: 12 } },
        1: { buy: 0, rides: { 0: 13, 1: 14, 2: 15 } },
        2: { buy: 3, rides: { 0: 16, 1: 17, 2: 18, 3: 19 }, bonuses: [{ title: 'Bonus 2', score: 200 }] },
      },
    },
  ],
}

// Fresh game with no turns
const freshGame = {
  started_at: '2026-01-01T00:00:00.000Z',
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

async function seedGame(page: any, gameId: string, game: any) {
  // Must navigate to origin first to access localStorage
  await page.goto('/blank', { waitUntil: 'commit' }).catch(() => {})
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(({ id, data }: { id: string; data: any }) => {
    localStorage.setItem(`railrider:game:${id}`, JSON.stringify(data))
  }, { id: gameId, data: game })
}

test.describe('Navigation', () => {
  test('root redirects to a new game URL', async ({ page }) => {
    await page.goto('/')
    await page.waitForURL(/\/game\/[a-z0-9]+\/round\/0\/player\/0/)
    expect(page.url()).toMatch(/\/game\/[a-z0-9]+\/round\/0\/player\/0/)
  })

  test('clicking round tabs changes URL', async ({ page }) => {
    await seedGame(page, GAME_ID, gameA)
    await page.goto(BASE)
    await page.waitForSelector('[data-testid="round-tabs"]')

    await page.click('[data-testid="round-tab-1"]')
    await page.waitForURL(/\/round\/1\//)
    expect(page.url()).toContain('/round/1/player/0')
  })

  test('clicking player row changes URL', async ({ page }) => {
    await seedGame(page, GAME_ID, gameA)
    await page.goto(BASE)
    await page.waitForSelector('[data-testid="player-list"]')

    // Click on a different player row's link
    const playerRows = page.locator('[data-testid^="player-row-"]')
    const count = await playerRows.count()
    expect(count).toBe(3)

    // Find and click a non-active player
    await page.click('[data-testid="player-row-1"] a')
    await page.waitForURL(/\/player\/1/)
    expect(page.url()).toContain('/player/1')
  })
})

test.describe('Share Buy', () => {
  test('clicking share rectangle sets buy in game state', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('[data-testid="share-rectangles"]')

    // Click railroad 2's share rectangle on the active player
    await page.click('[data-testid="player-row-0"] [data-testid="share-rect-2"]')

    // Verify localStorage was updated
    const state = await page.evaluate((id: string) => {
      return JSON.parse(localStorage.getItem(`railrider:game:${id}`) || '{}')
    }, GAME_ID)

    expect(state.rounds[0].turns['0'].buy).toBe(2)
  })

  test('clicking different railroad switches buy', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('[data-testid="share-rectangles"]')

    // Buy railroad 2
    await page.click('[data-testid="player-row-0"] [data-testid="share-rect-2"]')
    // Switch to railroad 4
    await page.click('[data-testid="player-row-0"] [data-testid="share-rect-4"]')

    const state = await page.evaluate((id: string) => {
      return JSON.parse(localStorage.getItem(`railrider:game:${id}`) || '{}')
    }, GAME_ID)

    expect(state.rounds[0].turns['0'].buy).toBe(4)
  })

  test('clicking same railroad toggles buy off', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('[data-testid="share-rectangles"]')

    // Buy railroad 2
    await page.click('[data-testid="player-row-0"] [data-testid="share-rect-2"]')
    // Click again to deselect
    await page.click('[data-testid="player-row-0"] [data-testid="share-rect-2"]')

    const state = await page.evaluate((id: string) => {
      return JSON.parse(localStorage.getItem(`railrider:game:${id}`) || '{}')
    }, GAME_ID)

    expect(state.rounds[0].turns['0'].buy).toBeUndefined()
  })
})

test.describe('Ride Sliders', () => {
  test('changing slider updates game state', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('[data-testid="ride-sliders"]')

    // Set slider for railroad 0 to value 5
    const slider = page.locator('[data-testid="ride-slider-0"]')
    await slider.fill('5')

    // Check localStorage
    const state = await page.evaluate((id: string) => {
      return JSON.parse(localStorage.getItem(`railrider:game:${id}`) || '{}')
    }, GAME_ID)

    expect(state.rounds[0].turns['0'].rides['0']).toBe(5)
  })
})

test.describe('Score Display', () => {
  test('displays correct scores with delta on round 1', async ({ page }) => {
    await seedGame(page, GAME_ID, gameA)
    await page.goto(`/game/${GAME_ID}/round/1/player/0`)
    await page.waitForSelector('[data-testid="player-list"]')

    // Round 1 cumulative scores: P0=49, P1=160, P2=66
    // Round 0 scores: P0=12, P1=117, P2=17
    // Deltas: P0=+37, P1=+43, P2=+49
    const p0Score = page.locator('[data-testid="player-row-0"] .player-score')
    await expect(p0Score).toContainText('$49')
    await expect(p0Score).toContainText('+$37')
  })
})

test.describe('Modals', () => {
  test('gear icon opens game settings modal', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('.game-header')

    await page.click('[aria-label="Game settings"]')
    await page.waitForURL(/\/settings/)
    await expect(page.locator('[data-testid="modal-content"]')).toBeVisible()
  })

  test('clicking backdrop closes modal', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/settings`)
    await page.waitForSelector('[data-testid="modal-backdrop"]')

    // Store last position so back navigation works
    await page.evaluate(({ id }: { id: string }) => {
      localStorage.setItem(`railrider:last:${id}`, JSON.stringify({ roundIdx: 0, playerIdx: 0 }))
    }, { id: GAME_ID })

    await page.click('[data-testid="modal-backdrop"]', { position: { x: 10, y: 10 } })
    await page.waitForURL(/\/round\//)
    expect(page.url()).not.toContain('/settings')
  })

  test('player color circle opens player settings modal', async ({ page }) => {
    await seedGame(page, GAME_ID, freshGame)
    await page.goto(`/game/${GAME_ID}/round/0/player/0`)
    await page.waitForSelector('[data-testid="player-list"]')

    await page.click('[data-testid="player-color-0"]')
    await page.waitForURL(/\/player\/0\/settings/)
    await expect(page.locator('[data-testid="modal-content"]')).toBeVisible()
  })
})

test.describe('Player Ordering', () => {
  test('round 1+ orders players by ascending previous score', async ({ page }) => {
    await seedGame(page, GAME_ID, gameA)
    await page.goto(`/game/${GAME_ID}/round/1/player/0`)
    await page.waitForSelector('[data-testid="player-list"]')

    // Round 0 scores: P0=12, P1=117, P2=17
    // Ascending order: P0(12), P2(17), P1(117)
    const rows = page.locator('[data-testid^="player-row-"]')
    const firstRow = await rows.nth(0).getAttribute('data-testid')
    const lastRow = await rows.nth(2).getAttribute('data-testid')
    expect(firstRow).toBe('player-row-0')
    expect(lastRow).toBe('player-row-1')
  })
})
