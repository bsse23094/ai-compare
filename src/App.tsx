import { useRef, useState, lazy, Suspense } from 'react'
import {
  ArrowLeftRight,
  History,
  Shuffle,
  Zap,
  X,
  ArrowUpRight,
  LoaderCircle,
} from 'lucide-react'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/manrope/index.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './App.css'
import { compare } from './services/api'
import type { Comparison } from './types'
const Breakdown = lazy(() => import('./Breakdown'))
const names = [
  'Cats',
  'Dogs',
  'Pizza',
  'Burgers',
  'Coffee',
  'Tea',
  'Sun',
  'Moon',
  'Mountains',
  'Beach',
  'Rockets',
  'UFOs',
  'Gaming',
  'Music',
  'Tigers',
  'Lions',
  'Robots',
  'Ghosts',
  'Aliens',
  'Dragons',
  'Unicorns',
  'Tacos',
  'Sushi',
]
const pairs = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [14, 15],
  [8, 9],
  [19, 20],
  [10, 11],
  [21, 22],
  [16, 18],
  [12, 13],
  [17, 16],
]
const preset = (n: number) => pairs[n].map((i) => names[i])
function mascot(name: string, side: number) {
  const key = name.trim().toLowerCase().replace(/s$/, '')
  const index = names.findIndex(
    (n) => n.toLowerCase().replace(/s$/, '') === key,
  )
  return index >= 0
    ? index
    : [16, 18, 17, 19, 20, 15, 14, 10, 11][
        (Array.from(key).reduce((a, c) => a + c.charCodeAt(0), 0) + side) % 9
      ]
}
function saved(): Comparison[] {
  try {
    return JSON.parse(localStorage.getItem('faceoff-v1') || '[]')
  } catch {
    return []
  }
}
export default function App() {
  const [items, setItems] = useState(preset(0))
  const [history, setHistory] = useState(saved)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Comparison | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLElement>(null)
  function edit(next: string[]) {
    setItems(next)
    setError('')
    setResult(null)
  }
  function show(data: Comparison) {
    setItems(data.items)
    setError('')
    setResult(data)
    requestAnimationFrame(() =>
      panel.current?.scrollIntoView({ block: 'start' }),
    )
  }
  async function run(pair: string[]) {
    const clean = pair.map((s) => s.trim())
    if (loading) return
    edit(clean)
    if (clean[0].toLowerCase() === clean[1].toLowerCase())
      return setError('Choose two different contenders.')
    setLoading(true)
    const response = await compare(clean)
    setLoading(false)
    if (!response.ok) return setError(response.error)
    show(response.result)
    const recent = [
      response.result,
      ...history.filter(
        (h) => JSON.stringify(h.items) !== JSON.stringify(clean),
      ),
    ].slice(0, 10)
    setHistory(recent)
    try {
      localStorage.setItem('faceoff-v1', JSON.stringify(recent))
    } catch {
      /* Session only */
    }
  }
  async function save() {
    if (!panel.current) return
    try {
      const capture = (await import('html2canvas')).default
      const canvas = await capture(panel.current, {
        backgroundColor: '#17171d',
        scale: 2,
      })
      const link = document.createElement('a')
      link.href = canvas.toDataURL()
      link.download = 'faceoff.png'
      link.click()
    } catch {
      setError('Could not save the image. Try again.')
    }
  }
  return (
    <>
      <header>
        <nav>
          <a href="#top">
            <Zap fill="currentColor" />
            FACEOFF
          </a>
          <button
            disabled={loading}
            onClick={() => dialog.current?.showModal()}
          >
            <History size={17} /> History
          </button>
        </nav>
      </header>
      <dialog ref={dialog}>
        <div className="tools">
          <h3>Recent matchups</h3>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {history.length === 0 && (
          <p>Your last 10 comparisons will appear here on this device.</p>
        )}
        {history.map((data, i) => (
          <button
            key={i}
            className="recent"
            onClick={() => {
              dialog.current?.close()
              show(data)
            }}
          >
            {data.items.join(' vs ')} <ArrowUpRight />
          </button>
        ))}
        {history.length > 0 && (
          <button
            onClick={() => {
              setHistory([])
              try {
                localStorage.removeItem('faceoff-v1')
              } catch {
                /* Session only */
              }
            }}
          >
            Clear history
          </button>
        )}
      </dialog>
      <main id="top">
        <small className="kicker">AI MATCHUP ARENA</small>
        <h1>
          HEAD <em>TO</em> HEAD
        </h1>
        <p>Pick any two things. Five rounds. One verdict.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void run(items)
          }}
        >
          <fieldset disabled={loading}>
            <div className="fighters">
              {items.map((item, i) => (
                <label className="fighter" key={i}>
                  <small>
                    <i /> PLAYER 0{i + 1}
                  </small>
                  <img
                    key={mascot(item, i)}
                    alt=""
                    src={
                      import.meta.env.BASE_URL + 'm' + mascot(item, i) + '.png'
                    }
                  />
                  <div className="entry">
                    <input
                      aria-label={'Player ' + (i + 1)}
                      value={item}
                      maxLength={100}
                      placeholder="Type anything"
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        edit(
                          items.map((v, j) => (j === i ? e.target.value : v)),
                        )
                      }
                    />
                    {item && (
                      <button
                        type="button"
                        aria-label={'Clear player ' + (i + 1)}
                        onClick={(e) => {
                          edit(items.map((v, j) => (j === i ? '' : v)))
                          e.currentTarget.parentElement
                            ?.querySelector('input')
                            ?.focus()
                        }}
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>
                </label>
              ))}
              <div className="versus">
                <strong>VS</strong>
                <button
                  type="button"
                  title="Swap players"
                  aria-label="Swap players"
                  onClick={() => edit([...items].reverse())}
                >
                  <ArrowLeftRight size={18} />
                </button>
              </div>
            </div>
            <div className="actions">
              <button className="go" disabled={items.some((n) => !n.trim())}>
                {loading ? (
                  <>
                    <LoaderCircle className="spin" />
                    Judging rounds…
                  </>
                ) : (
                  <>
                    <Zap fill="currentColor" />
                    Start matchup
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  const choices = pairs
                    .map((_, i) => preset(i))
                    .filter((p) => p.join() !== items.join())
                  edit(choices[Math.floor(Math.random() * choices.length)])
                }}
              >
                <Shuffle size={18} />
                Random
              </button>
            </div>
          </fieldset>
        </form>
        {error && <p role="alert">{error}</p>}
        {result && (
          <section ref={panel} aria-live="polite">
            <Suspense fallback="Drawing scores…">
              <Breakdown
                key={JSON.stringify(result.items)}
                data={result}
                save={save}
              />
            </Suspense>
          </section>
        )}
        <div className="picks">
          <small>QUICK MATCHUPS</small>
          <div>
            {[2, 1, 3, 6].map((n) => (
              <button
                key={n}
                disabled={loading}
                onClick={() => void run(preset(n))}
              >
                <img
                  alt=""
                  src={import.meta.env.BASE_URL + 'm' + pairs[n][0] + '.png'}
                />
                {preset(n)[0]} <i>vs</i> {preset(n)[1]}
              </button>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
