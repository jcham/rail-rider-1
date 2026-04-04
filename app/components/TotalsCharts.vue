<script setup lang="ts">
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import type { Game } from '~/lib/game.types'
import { calculateScoresOverRounds, calculateRidesOverRounds } from '~/lib/game.lib'
import { PLAYER_CSS_COLORS, RAILROAD_CSS_COLORS } from '~/lib/colors'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const props = defineProps<{ game: Game }>()

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

const scoresChartData = computed(() => {
  const scoresOverRounds = calculateScoresOverRounds(props.game)
  const labels = scoresOverRounds.map((_, i) => ROMAN[i])

  const datasets = props.game.players.map((player, pIdx) => ({
    label: player.name || `Player ${pIdx + 1}`,
    data: scoresOverRounds.map(scores => scores[pIdx] || 0),
    borderColor: PLAYER_CSS_COLORS[player.color],
    backgroundColor: PLAYER_CSS_COLORS[player.color],
    tension: 0.3,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 3,
  }))

  return { labels, datasets }
})

const ridesChartData = computed(() => {
  const ridesOverRounds = calculateRidesOverRounds(props.game)
  const labels = ridesOverRounds.map((_, i) => ROMAN[i])

  const datasets = props.game.railroads.map((railroad, rIdx) => ({
    label: railroad.color.charAt(0).toUpperCase() + railroad.color.slice(1),
    data: ridesOverRounds.map(rides => rides[rIdx] || 0),
    borderColor: RAILROAD_CSS_COLORS[railroad.color],
    backgroundColor: RAILROAD_CSS_COLORS[railroad.color],
    tension: 0.3,
    pointRadius: 5,
    pointHoverRadius: 7,
    borderWidth: 3,
  }))

  return { labels, datasets }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#5C4A3A',
        font: { family: 'Jost, sans-serif', size: 13, weight: 600 as const },
        padding: 16,
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#5C4A3A', font: { family: 'Jost, sans-serif', weight: 700 as const } },
      grid: { color: 'rgba(92, 74, 58, 0.1)' },
    },
    y: {
      beginAtZero: true,
      ticks: { color: '#5C4A3A', font: { family: 'Jost, sans-serif' } },
      grid: { color: 'rgba(92, 74, 58, 0.15)' },
    },
  },
}
</script>

<template>
  <div class="totals-charts">
    <section class="chart-section">
      <h2>Player Scores</h2>
      <div class="chart-container">
        <Line :data="scoresChartData" :options="chartOptions" />
      </div>
    </section>

    <section class="chart-section">
      <h2>Railroad Rides</h2>
      <div class="chart-container">
        <Line :data="ridesChartData" :options="chartOptions" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.totals-charts {
  flex: 1;
  overflow: auto;
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  background: linear-gradient(135deg, var(--board-bg) 0%, var(--board-bg-dark) 100%);
  border-top: 3px solid var(--board-brown-light);
}

.chart-section h2 {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-dark);
  margin-bottom: var(--space-sm);
  letter-spacing: 0.05em;
}

.chart-container {
  position: relative;
  height: 340px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 12px;
  padding: var(--space-md);
  border: 1px solid var(--board-brown-light);
}

@media (max-width: 768px) {
  .totals-charts {
    padding: var(--space-xs);
    gap: var(--space-sm);
  }

  .chart-section h2 {
    font-size: 1rem;
    margin-bottom: var(--space-xs);
  }

  .chart-container {
    height: calc(50vh - 60px);
    padding: var(--space-xs);
    border-radius: 8px;
  }
}
</style>
