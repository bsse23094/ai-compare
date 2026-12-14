import type { Comparison } from '../types'

type CompareResponse =
  { ok: true; result: Comparison } | { ok: false; error: string }

export async function compare(items: string[]): Promise<CompareResponse> {
  const url =
    import.meta.env.VITE_WORKER_URL ||
    'https://ai-compare-worker.bsse23094.workers.dev/api/compare'
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(35000),
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
    const json = (await response.json()) as CompareResponse
    if (!response.ok && json.ok)
      return {
        ok: false,
        error: 'The comparison service is unavailable. Please try again.',
      }
    if (
      json.ok &&
      (!json.result ||
        !json.result.criteria?.length ||
        !json.result.strengths ||
        !json.result.tradeoffs)
    )
      return {
        ok: false,
        error:
          'The comparison service needs an update. Please try again later.',
      }
    return json
  } catch {
    return {
      ok: false,
      error:
        'Could not reach the comparison service. Check your connection and try again.',
    }
  }
}
