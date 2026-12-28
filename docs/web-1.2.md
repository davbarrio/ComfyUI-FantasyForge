# FantasyForge web 1.2

The public site produces editable text. The classic engine is unlimited. Twenty collections add art direction without changing world indices or the seed algorithm. The example is editorial. With AI paused, the quick editor arranges your idea and visual cues without translating it. Use the classic panel for saved history and batches. Private rendering remains in Studio 1.1 prerelease.

## Deployment and budget

Build with python -B ops/publish.py build and publish from clean main with python -B ops/publish.py production. Never publish raw files from the repository root. The Pages Worker serves the API and editorial CSP. No inference runs on navigation. The client requests public availability only.

The safe default is disabled. A production rollout requires a confirmed available model, a free account budget shared across all applications, Workers AI binding AI, D1 binding DB initialized with ops/quota.sql, Turnstile for the exact hostname with action prompt, SITE_KEY, secret TURNSTILE_SECRET, secret DAILY_SECRET and MODEL. AI_ENABLED must be 1. SHARED_BUDGET must be an internal service binding. POST /reserve accepts app, day (UTC epoch days), id, neurons and model. It must reserve atomically across every app, deny replay and return a successful JSON response with reserved set to true only after durable debit. No coordinator is provisioned here. Do not enable without that guarantee. An isolated per-site cap cannot protect an account.

VISITOR, GLOBAL and NEURONS can reduce daily limits of 5 per network address, 150 global and 2,000 estimated neurons respectively. The address rotates through a daily salted digest. Shared networks share a quota. D1 reserves before inference, with two leases, a 15-second cooldown and unique request IDs. Failed reservations at the account service and provider failures after local reservation still consume local allowance. Prior-day rows are pruned on subsequent writes. No model input or output is written to D1. No automatic retries. The estimate uses UTF-8 bytes plus template headroom and the maximum output length. Recheck rates and availability before enabling. See [Workers AI prices](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [catalog](https://developers.cloudflare.com/workers-ai/models/).

TEKLAB Core gates measurement. Action names use fixed same-origin POST paths for aggregate HTTP analysis without query strings, cookies, user text or referrers. Counts depend on Cloudflare analytics coverage. They are not GA4 events. Pages with query parameters do not measure. The editorial CMP controls advertising separately.

Run node tests/ai.mjs with Node 22.13+ for SQLite and mocked provider checks. This is not a live Turnstile, D1 or model test.