export type Comparison = {
  items: string[]
  criteria: { name: string; a: number; b: number; why?: string }[]
  strengths: string[][]
  tradeoffs: string[][]
  verdict: string
  summary: string
}

