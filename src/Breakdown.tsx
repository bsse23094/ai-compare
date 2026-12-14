import { useState } from 'react'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  LinearScale,
  CategoryScale,
  BarElement,
} from 'chart.js'
import { Radar, Bar } from 'react-chartjs-2'
import {
  Radar as Web,
  ChartNoAxesColumn,
  Download,
  Trophy,
  Plus,
  Minus,
} from 'lucide-react'
import type { Comparison } from './types'
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  LinearScale,
  CategoryScale,
  BarElement,
)
const colors = ['#63adff', '#ff7669']
export default function Breakdown({
  data,
  save,
}: {
  data: Comparison
  save: () => void
}) {
  const [radar, setRadar] = useState(false)
  const [selected, select] = useState(0)
  const { items, criteria } = data
  const labels = criteria.map((c) => c.name)
  const datasets = items.map((label, i) => ({
    label,
    data: criteria.map((c) => (i ? c.b : c.a)),
    borderColor: colors[i],
    backgroundColor: colors[i],
    borderRadius: 5,
  }))
  const avg = datasets.map(
    (d) => d.data.reduce((s, n) => s + n, 0) / criteria.length,
  )
  const round = criteria[selected]
  const common = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 0
        : 700,
    },
    plugins: { tooltip: { displayColors: true } },
    onClick: (_: unknown, points: { index: number }[]) => {
      if (points.length) select(points[0].index)
    },
  }
  return (
    <>
      <div className="scores">
        {items.map((name, i) => (
          <div key={i}>
            <span>{name}</span>
            <strong>{avg[i].toFixed(1)}</strong>
          </div>
        ))}
        <small>
          <Trophy /> AVG / 100
        </small>
      </div>
      <h2>{data.verdict}</h2>
      <p>{data.summary}</p>
      <div className="tools">
        <h3>Round by round</h3>
        <div data-html2canvas-ignore>
          <button aria-pressed={!radar} onClick={() => setRadar(false)}>
            <ChartNoAxesColumn size={16} />
            Bars
          </button>
          <button aria-pressed={radar} onClick={() => setRadar(true)}>
            <Web size={16} />
            Radar
          </button>
        </div>
      </div>
      <div className="visual">
        <div className="chart">
          {radar ? (
            <Radar
              aria-label="Radar comparison"
              data={{
                labels: labels.map(
                  (l) => l.match(/.{1,12}(?:\s|$)|.{1,12}/g) ?? [l],
                ),
                datasets: datasets.map((d) => ({
                  ...d,
                  pointBackgroundColor: d.borderColor,
                  backgroundColor: d.borderColor + '33',
                  fill: true,
                })),
              }}
              options={{
                ...common,
                scales: {
                  r: {
                    min: 0,
                    max: 100,
                    grid: { color: '#41414c' },
                    angleLines: { color: '#41414c' },
                    ticks: { display: false },
                    pointLabels: { color: '#ddd' },
                  },
                },
              }}
            />
          ) : (
            <Bar
              aria-label="Scores for each round"
              data={{ labels: labels.map((_, i) => 'R' + (i + 1)), datasets }}
              options={{
                ...common,
                scales: {
                  y: {
                    min: 0,
                    max: 100,
                    grid: { color: '#32323b' },
                    ticks: { color: '#aaaabc' },
                  },
                  x: { grid: { display: false }, ticks: { color: '#ddd' } },
                },
              }}
            />
          )}
        </div>
        <div>
          {criteria.map((c, i) => (
            <button
              key={i}
              className="round"
              aria-pressed={i === selected}
              onClick={() => select(i)}
            >
              <b>{c.a}</b>
              <span>{c.name}</span>
              <b>{c.b}</b>
            </button>
          ))}
        </div>
      </div>
      <p className="why" aria-live="polite">
        <small>
          R{selected + 1} / {round.name}
        </small>{' '}
        {round.why || 'Select a round to compare scores.'}
      </p>
      <div className="details">
        {items.map((name, i) => (
          <div key={i}>
            <h3>{name}</h3>
            {data.strengths[i].map((s, j) => (
              <p key={j}>
                <Plus />
                {s}
              </p>
            ))}
            {data.tradeoffs[i].map((s, j) => (
              <p key={j}>
                <Minus />
                {s}
              </p>
            ))}
          </div>
        ))}
      </div>
      <div className="tools">
        <p>Subjective AI scores · Each round counts equally.</p>
        <button data-html2canvas-ignore onClick={save}>
          <Download size={16} /> Save PNG
        </button>
      </div>
    </>
  )
}
