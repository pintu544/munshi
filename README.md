# Munshi मुंशी — submission-readiness agent on a Fly Sprite

**Live:** https://munshiagent.xyz (Sprite: https://munshi-cattr.sprites.app) · Built during **Fly Hack-mas 2026** (26 Dec 2026 – 1 Jan 2027)

Munshi (Hindi for the clerk who keeps the records) is a personal agent that
lives on a Fly Sprite and keeps one honest ledger: my real hackathon
deadlines, what each submission still needs, and live evidence that the
required pieces actually exist. Ask it **"Munshi, kya bacha hai?"**
("what's left?") and it answers nearest-deadline-first, in Hindi or English,
on screen and out loud. Missing items get a red **MISSING** stamp; done
items a green **DONE** stamp. There is also an Ugly Sweater mode, because
Hack-mas.

## Why a Sprite, why connectors

The whole point: **no provider key ever touches the box.**

```
Browser ──HTTPS──▶ Sprite "munshi" (org pintu-kumar-661)
                     │  Node service, SQLite ledger on Sprite disk
                     │  (survives sleep → wake; checkpointed)
                     ▼  NO Authorization header sent by the app
              Sprites connector gateway (holds the credentials)
                     ├── GitHub connector ──▶ repo evidence (public? homepage?)
                     ├── Box connector ─────▶ rules docs in my Box root folder
                     ├── Deepgram connector ▶ Aura voice for English answers
                     └── OpenRouter connector ▶ free-model brain, ledger-grounded
```

- The app only knows gateway base URLs (`MUNSHI_GATEWAY_*`), discovered
  inside the Sprite with `sprite-env connectors find <provider>`.
- `/api/proof` shows the snow-globe panel: provider keys on box = **NONE**,
  gateway connectors present, boot time. No env dump, no DB path.
- Four connectors are live: GitHub, Box, Deepgram (voice) and OpenRouter
  (brain, free model router). Pinecone and WorkOS are labelled
  **unavailable** in the UI and API. Nothing is simulated.
- GitHub evidence falls back to the direct public API — labelled as a
  fallback — only if the connector call fails.

## Verified live (31 Dec 2026)

- Sprite `munshi` running in Fly org `pintu-kumar-661`; service `munshi`
  (Node, port 8080, restart always); checkpointed. Public at
  https://munshiagent.xyz and https://munshi-cattr.sprites.app.
- Four connectors connected, granted to Sprites named `munshi*`, and called
  from inside the Sprite through the gateway with no Authorization header:
  GitHub (account `pintuskumar`), Box (partner; 4 rules docs, matching doc
  read back as a citation), Deepgram (Aura speak verified, English answers;
  Hindi answers use the labelled browser Hindi voice), OpenRouter
  (free-model brain rephrasing a verified rule answer; a grounding check
  falls back to the rule answer if the model drifts).
- `/api/proof`: provider keys on box = **NONE**, gateway providers =
  github, box, deepgram, openrouter. Pinecone and WorkOS are labelled
  unavailable — not configured, never simulated.
- Ledger seeded with my real deadlines (SignBridge, Quackathon,
  Hack-mas itself, MedDroid, ClaimCheck) — editable in the UI with the
  admin PIN; the public page is read-only.

## Run it yourself

Node ≥ 22, zero dependencies (uses built-in `node:sqlite`).

```bash
node server.mjs          # PORT env, default 8080; DB munshi.db (MUNSHI_DB to override)
node --test              # 19 tests (CI on every push)
node scripts/probe.mjs   # Slice-0 connector probe, run inside a Sprite
```

On a Sprite: upload the folder, create a service
(`sprite-env services create munshi --cmd node --args server.mjs --http-port 8080 --dir /home/sprite/munshi`),
set `MUNSHI_GATEWAY_*` from `sprite-env connectors find`, restart.

## API

| Route | What |
|---|---|
| `GET /api/health` | liveness |
| `GET /api/deadlines` · `POST` (admin PIN) | ledger (with readiness %); public page is read-only |
| `GET /api/audit?id=` | checklist + live GitHub/Box/live-site evidence |
| `GET /api/box` | Box root items via connector gateway |
| `GET /api/connectors` | configured vs unavailable, honestly |
| `GET /api/proof` | keys-on-box proof panel data |
| `GET /api/next` | single most urgent missing item |
| `POST /api/ask` | "kya bacha hai?" / named deadline / "sab batao" → spoken-ready answer (OpenRouter brain, grounding-checked) |
| `POST /api/speak` | Deepgram Aura voice via connector (English; Hindi → labelled browser voice) |
| `POST /api/pin-check` (admin PIN) | verify PIN server-side before unlocking edits |
| `POST /api/items` · `PATCH/DELETE /api/items/:id` · `DELETE /api/deadlines/:id` (admin PIN) | edit checklist + ledger |
| `POST /api/snapshot` · `/api/scramble` · `/api/restore` (admin PIN) | checklist snapshot demo; scramble auto-snapshots first |
| `GET /api/probe?provider=` | connector status only — provider bodies are never returned |

Writes require header `x-munshi-pin` matching `MUNSHI_ADMIN_PIN_HASH`
(sha256 of the PIN) in the service env; with no hash configured, writes are
locked entirely. Stored repo/live URLs must be public https (SSRF guard).
Public compute endpoints are rate-limited per IP, PIN guessing locks out
for 5 minutes, evidence is cached 45s so demo refreshes do not burn
connector quota, and every response carries CSP / frame / nosniff headers.

## Honest limits

- Pinecone rule-memory is designed but **not live** — its connector is
  not configured on this Sprite yet, so the UI says "unavailable"
  instead of faking it. Deepgram voice and the OpenRouter brain are live
  via connectors (verified 30 Dec 2026 night).
- Checklist snapshot/undo is a local DB snapshot; whole-Sprite checkpoints
  are separate (`sprite-env checkpoint`).
- The ledger is my real data; anyone forking this should replace the seed.

MIT © Pintu Kumar
