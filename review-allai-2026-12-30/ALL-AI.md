# Munshi — all-7-AI review, 30 Dec 2026 night

Live verified by Muse: https://munshi-cattr.sprites.app 200, /api/health ok,
GitHub+Box evidence LIVE via gateway, Box root 0 items, Hack-mas 50%.

| Seat | Score /110 | Verdict |
|---|---:|---|
| Muse | 70 | FIX-FIRST |
| Codex | 68 | FIX-FIRST |
| Kiro | 87 | FIX-FIRST |
| Cursor (grok-4.7-medium) | 62 | FIX-FIRST |
| Grok | 67 | FIX-FIRST |
| Devin | 82 | FIX-FIRST |
| Antigravity | 74 | FIX-FIRST |
| **Mean** | **72.9** | **7/7 FIX-FIRST** |

Cursor+Grok both Grok-family, not fully independent. Kiro/Devin scored
generously (did not weight public-write/PII risk as hard); strict seats
62–74.

## Consensus must-fix before demo (ranked)
1. **Lock public writes** (7/7): POST/PATCH/scramble/snapshot/restore are
   unauthenticated on the public URL — anyone can wipe DONE stamps mid-demo,
   spam deadlines, SSRF via stored `live` URL HEAD. Gate with admin PIN
   env / read-only public + disposable demo, validate https URLs, cap body.
   Scramble must auto-snapshot first.
2. **Close /api/probe + trim /api/proof** (6/7): probe returns raw GitHub
   profile + Box user (email/account id = PII leak); proof dumps all env
   names + DB path + hardcoded checkpoint string + `started` = now each call.
   Return only {ok,state,status}, gateway names, keysOnBox NONE, boot time.
3. **Populate Box root** (7/7): 0 items kills $1,500 Box prize + demo panel
   says "empty". Drag 2–3 real rules docs via Box web UI (connector upload
   403, never claim it); ideally read 1 doc into a checklist citation.
4. **Record demo + post tagging @flydotio, then submit** (7/7): both still
   MISSING on own ledger; submit before 2 Jan 13:29 IST, only on Pintu go.
   Update SUBMISSION.md stale "toggle public" line (already public).
5. **Fix overclaims** (5/7): Hindi = prefix + English (79-word answer, too
   long; Devanagari doesn't trigger); DONE/MISSING are manual stamps, not
   auto-verified by GitHub/Box evidence; startup SQL force-marks Sprite/
   connector DONE; checkpoint undo = local DB snapshot. Shorten ask answer,
   real Hindi or relabel, tie at least Hack-mas stamps to live evidence.

Nice: sweater ornaments tied to readiness (Codex), route tests + CI (Kiro),
GitHub pushed_at evidence (Devin), .active row highlight + IST timezone +
404 on unknown audit/patch (Antigravity), focus-visible + sweater contrast.

Prize read: Grand weak, 2nd plausible after fixes, Sweater best immediate,
Box weak until docs land. Target 85–90 after fixes 1–5 + demo.

Raw seat outputs in this folder (BRIEF.txt, *.out, cursor.txt).
