# Faceoff

A playful app for comparing two things, from everyday choices to imaginary matchups. React and Vite power the frontend; a Cloudflare Worker calls Workers AI and returns a structured comparison. Scores are subjective AI estimates and are not live research.

## Run locally

```sh
npm ci
npm run dev
```

The frontend sends requests to `VITE_WORKER_URL` (the full `/api/compare` URL). Set it in `.env.local` to use your own Worker. Without it, the app uses the existing `ai-compare-worker.bsse23094.workers.dev` endpoint. The Worker uses GPT-OSS-20B through Workers AI.

## Deploy the comparison API

1. Sign in to Cloudflare and enable Workers AI for your account.
2. Install Wrangler or run it with `npx wrangler` and authenticate with `npx wrangler login`.
3. From `cloudflare-worker`, run `npx wrangler deploy`.
4. Point `VITE_WORKER_URL` at `https://YOUR-WORKER.workers.dev/api/compare` and rebuild the frontend with `npm run build`.

The `[ai]` binding in `wrangler.toml` connects the Worker to Cloudflare Workers AI. No Gemini or browser-side API key is needed. Workers AI includes a free daily allocation of 10,000 neurons; actual comparisons per day depend on token usage and model pricing. See [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) for current limits and paid-plan charges. Local Worker development also uses the remote AI service and requires a Cloudflare login.

The endpoint is public and consumes your account's allocation. For a public deployment, configure Cloudflare rate limiting or AI Gateway controls to protect that quota. Do not put provider credentials in frontend environment variables.

## Checks

```sh
npm run build
npm run lint
```

## Matchups

Each comparison has five equally weighted rounds. The Worker converts lower-is-better ratings to points by subtracting them from 100. It keeps up to 128 results per running isolate for 15 minutes. The browser stores the last ten results locally until cleared from History. Select a round in the score list or the Chart.js bar or radar view to read its explanation.

The bundled 3D mascots come from [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) under the [MIT license](public/emoji-license.txt). Custom names without a matching illustration use a decorative mascot.
