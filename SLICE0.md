# Slice 0 probe — result 30 Dec 2026 ~22:18 IST

## Probed from Muse VM (not a Sprite)
- No `fly`/`flyctl`/`sprite` CLI installed, no Fly token in env, no `~/.fly`. Cannot create Sprite or read Pintu's Fly org from here.
- `scripts/probe.mjs`: where=not-a-sprite, `sprite-env` not found, `sprite.internal` gateway unreachable (expected — gateway only works inside a Sprite, docs: 401 from laptop/CI), `api.sprites.dev/v1/gateway` 404 unauthenticated root.
- Docs verified live 30 Dec: gateway URL forms, deny-by-default policy (must grant Sprite access or 403), GitHub=OAuth, OpenRouter managed/BYOK, Custom API fallback, dashboard org → Connectors → Add connection, Gateway Playground to test, `sprite-env connectors find <provider>` on Sprites 2.

## Account note (Pintu)
Fly login in his browser used GitHub **pintuskumar** (different from main **pintu544** where repos live). Consequences: Fly org/Sprite is under pintuskumar; GitHub connector OAuth will grant pintuskumar — fine for public pintu544 repo evidence, not for pintu544 private repos. Submission repo: create under pintu544 (normal) or pintuskumar — Pintu decides; do not mix silently.

## Pintu steps (his browser, ~15 min) — GO/NO-GO gate
1. Fly dashboard: confirm org + plan/credit + spend limit if offered.
2. Create Sprite named `munshi`; note its HTTPS URL.
3. Org → Connectors → Add connection: screenshot/list which providers his org can add (GitHub, Box, Pinecone, Deepgram, OpenRouter, WorkOS, Custom API).
4. Connect GitHub OAuth (pintuskumar) + at least one partner (Box/Pinecone/Deepgram) if available; keys only in Fly dashboard, never chat.
5. On each connector: grant access to Sprite `munshi` (name prefix/labels/allow) — deny-by-default otherwise.
6. Gateway Playground: send GitHub `GET /user` from Sprite munshi; screenshot result.
GO if ≥2 connectors live incl. ≥1 partner; else pivot scope to available (minimum 1 qualifies).

## Then Muse (inside Sprite)
Upload app, `node server.mjs` as service, set `MUNSHI_GATEWAY_*` from `sprite-env connectors find`, run probe + `/api/probe?provider=github`, verify sleep→wake data intact, checkpoint demo.

## Update 30 Dec 2026 ~22:52 IST — Slice 0 GO
- SPRITES_TOKEN saved in Doppler muse/dev by Pintu; used via env only, never printed.
- Sprite `munshi` created in org pintu-kumar-661 (GitHub pintuskumar), running, URL https://munshi-cattr.sprites.app (auth: sprite — scoped token cannot set public; Pintu dashboard toggle needed for public demo).
- Connectors connected + granted munshi*: GitHub pintuskumar (repo, read:org), Box PINTU KUMAR (root_readwrite). Gateway verified inside Sprite, no Authorization header: GitHub /user 200 login pintuskumar; Box folders/0/items 200, /api/probe box live 200.
- Munshi deployed to /home/sprite/munshi, service `munshi` (node server.mjs, http-port 8080, restart always), gateway env set, local HTTP 200, /api/health ok, keysOnBox NONE, checkpoint created. Tests pass inside Sprite.
- GO: ≥2 connectors live incl. partner Box.

## Update 30 Dec 2026 ~22:59 IST — URL public
- Pintu saved unrestricted `FLY_TOKEN` in Doppler muse/dev; used via env only, never printed.
- `sprite -o pintu-kumar-661 config update --url-auth public munshi` → Updated munshi. Config now `url-auth: public`; info Auth: public, URL https://munshi-cattr.sprites.app.
- Unauthenticated verify: `GET /` → 200 (Munshi HTML), `GET /api/health` → 200 `{"ok":true,"app":"munshi",...}`.

## Domain munshiagent.xyz — 30 Dec 2026 ~23:10 IST
- Pintu bought munshiagent.xyz; Cloudflare zone d13710fed4f4474abeed3e5fb7c8cb97 (account 6b03dd6225e1bc4f62f003e1ed1c2f3a), status pending, NS brynne/louis.ns.cloudflare.com, original parking1/2.gen.xyz.
- Sprites has no native custom domains; Host-header origin rule is Enterprise-only (API: not entitled). Workaround: Worker `munshi-proxy` reverse-proxies to https://munshi-cattr.sprites.app (path/query/method/body preserved, redirects rewritten). Routes munshiagent.xyz/* + www.munshiagent.xyz/* live. Proxied CNAME @ + www -> munshi-cattr.sprites.app created. SSL mode full.
- Verify 23:10 IST: Sprite /api/health 200 ok. munshiagent.xyz still NXDOMAIN in Cloudflare + Google DoH (registry not yet delegated) — Pintu must confirm registrar nameservers are brynne/louis.ns.cloudflare.com; once zone activates, https://munshiagent.xyz should serve Munshi via Worker. Re-verify then.

## Update 30 Dec 2026 ~23:35 IST — Deepgram + OpenRouter wired via API
- Created via POST api.sprites.dev/v1/oauth/connections/api_key with FLY_TOKEN auth; keys pulled from Doppler muse/dev in-process, never printed/logged: Deepgram (DEEPGRAM_API_KEY) id nC6_-66Nyg0HNuXz4iM4vQ, OpenRouter (OPENROUTER_API_KEY1) id kCWLmbUwjSvKpOYM0vIplw, both access_policy name_prefix munshi. Org now 4 connectors: GitHub, Box, Deepgram, OpenRouter.
- Service restarted; auto-discovery lit both up. Verified public: /api/connectors deepgram+openrouter configured, /api/proof gatewayProviders 4 keysOnBox NONE, Deepgram /api/speak 200 audio/mpeg, OpenRouter probe 200 live, /api/ask brain = OpenRouter via gateway.
- Fixes: gateway path is /v1/... (not /api/v1/...); all 8 OpenRouter keys free-tier/no credits, so default model openrouter/free (paid gpt-4o-mini returned 402). Deepgram probe GET /v1/projects 403 = endpoint not in connector allowlist (listen/speak only); speak itself verified live.
