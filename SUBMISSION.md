# Munshi — demo script + submission pack (Fly Hack-mas 2026)

Deadline: **before midnight PST 1 Jan 2027 = 2 Jan 13:29 IST**. Target: post + submit 1 Jan evening IST, only on Pintu's go.
Form: Google Form linked from https://fly.io/hackmas/ (code link + demo + 1–2 sentence description).
Rule: share first — post on X/LinkedIn with short demo, tag **@flydotio**.

## Before recording (checklist)
- [x] Sprite URL is **public** (verified 30 Dec 2026, unauthenticated 200).
- [ ] Unlock edits with the admin PIN Muse gives you (top right → Unlock edits) before the snapshot/scramble demo — public page is read-only.
- [ ] Open https://munshi-cattr.sprites.app once to wake it; confirm GitHub + Box evidence show LIVE.
- [x] Box root populated with real rules docs via connector upload (`/upload/files/content` gateway path); Munshi reads one back as a citation in the audit panel.
- [ ] Record screen + own voice, target **90 seconds**, landscape for X/LinkedIn.

## Demo script (own voice, ~90s)
1. **Hook (0:00)** — "I enter a lot of hackathons. The hard part is not building — it is remembering what each submission still needs. So I built Munshi, my clerk, and he lives on a Fly Sprite."
   *Show: header + ledger with real deadlines, readiness bars.*
2. **Ask (0:15)** — Point at the Next-action strip, then type/speak: "Munshi, kya bacha hai?" Let it answer out loud. Then "sab batao" for the full summary.
   "Nearest deadline first, what is missing, in Hindi or English — or ask about one named deadline."
3. **Audit + evidence (0:35)** — Click **Fly Hack-mas Munshi**.
   "Every required item is stamped DONE or MISSING. And Munshi does not take my word for it — GitHub evidence and my Box rules folder are checked live, through Sprites connectors."
   *Point at GitHub LIVE + Box LIVE boxes.*
4. **No keys on the box (0:55)** — Scroll to Snow-globe proof.
   "The Sprite holds no GitHub token and no Box key. The connector gateway holds them; my app sends no Authorization header at all. Keys on box: NONE. Connectors I have not configured say 'unavailable' — nothing is faked."
5. **Checklist snapshot restore (1:10)** — Snapshot → Scramble → Undo.
   "Snapshot, scramble the whole checklist — it auto-snapshots first, so nothing can be lost — and undo. The ledger lives on the Sprite disk and survives sleep and wake."
6. **Sweater + close (1:25)** — Toggle Ugly Sweater mode.
   "And yes — Ugly Sweater mode. Munshi, built for Hack-mas on a Sprite. Dhanyavaad!"
   *End on sweater UI + URL visible.*

## Submission description (1–2 sentences, paste-ready)
Munshi is a submission-readiness clerk that lives on a Fly Sprite: it keeps my real hackathon deadlines in SQLite on the Sprite disk, stamps every required item DONE or MISSING, and verifies GitHub repo + Box rules-folder evidence live through Sprites connectors — with no provider key ever on the box. Ask "Munshi, kya bacha hai?" and it answers what's left, nearest deadline first, in Hindi or English.

## Form fields (paste-ready)
- Project name: Munshi
- Code: https://github.com/pintu544/munshi
- Demo / live URL: https://munshi-cattr.sprites.app
- Social post URL: (fill after posting)
- Connectors used: GitHub (OAuth) + Box (partner), both via Sprites connector gateway, granted to munshi*
- Built during Hack-mas: yes, 30 Dec 2026 – 1 Jan 2027

## X post (copy-paste, attach demo video)
I built Munshi for @flydotio Hack-mas: a submission-readiness clerk that lives on a Sprite.

It keeps my real hackathon deadlines, stamps what's DONE / MISSING, and checks GitHub + Box evidence live through Sprites connectors — no provider key ever on the box.

"Munshi, kya bacha hai?" → he answers. Ugly Sweater mode included.

Live: https://munshi-cattr.sprites.app
Code: https://github.com/pintu544/munshi

#Hackmas #buildinpublic

## LinkedIn post (copy-paste, attach demo video)
For Fly.io Hack-mas I built Munshi — a personal submission-readiness agent that lives on a Fly Sprite.

The problem: I enter many hackathons, and tracking what each submission still needs (demo video, write-up, social post, final submit) is where things slip.

Munshi keeps my real deadlines in SQLite on the Sprite disk, stamps every required item DONE or MISSING, and verifies evidence live: GitHub repo state and my Box rules folder, both through Sprites connectors. The Sprite itself holds no provider keys — the connector gateway holds them, and the app sends no Authorization header. Connectors I haven't configured are labelled "unavailable", never simulated.

Ask "Munshi, kya bacha hai?" ("what's left?") and it answers nearest-deadline-first, in Hindi or English. Plus a checkpoint-undo demo and an Ugly Sweater mode, because Hack-mas.

Live: https://munshi-cattr.sprites.app
Code: https://github.com/pintu544/munshi

@flydotio #Hackmas #BuildInPublic

## After submitting
- Test every filed link (repo, live URL, post) and report exact confirmation.
- Destroy the Sprite after judging (winners by email 4–7 Jan) to avoid billing; keep repo.
- Do not claim Pinecone/Deepgram — not configured; UI labels them unavailable.

## Win-first notes (30 Dec night)
- Judges = Box ($1,500), Pinecone (AirPods), Deepgram (Startup Program), WorkOS (StopWatch). Top competitors seen (Shelf Elf, Shepherd Night Patrol) run 4–6 connectors incl. all partners + sweater mode. Munshi today: GitHub + Box live.
- Highest-value Pintu step (10 min, dashboard): connect **Deepgram** (key already in Doppler as DEEPGRAM_API_KEY — copy from Doppler UI, never chat) at https://fly.io/dashboard/pintu-kumar-661/sprites/connectors/new?type=deepgram&sprite=munshi and **OpenRouter** (key in Doppler) via Connectors → Add, grant munshi* both. Code auto-discovers on restart: Deepgram speaks answers, OpenRouter brain answers grounded in ledger. That makes 4 connectors.
- Box proof strengthened: 4 docs in root incl. munshi-submission-pack.txt uploaded via connector (201), rules doc read back as citation.
- Demo must show: Next-action strip → ask Hindi → audit evidence LIVE → keys NONE → snapshot/scramble/undo → sweater. Record 1 Jan, post tagging @flydotio, submit before 2 Jan 13:29 IST on Pintu go.
