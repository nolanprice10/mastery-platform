# Adaptive Mastery Platform (Chess + Zetamac)

A single static file, `index.html`, with no build step. Everything runs in the browser: chess.js and Stockfish load from CDNs, and the app reads from the Chess.com public API and the Lichess puzzle API (both allow cross-origin requests).

## Deploy (GitHub Pages)
1. Create a public repo, add `index.html`, and push.
2. Repo → Settings → Pages → Deploy from branch `main` / root.
3. In Google Sites: Insert → Embed → **By URL** → paste the Pages URL. Make the embed box tall (about 2000px) so the iframe doesn't scroll. The app has no fixed heights and grows with its content.

Netlify/Vercel work too: drag and drop the folder.

## Cross-device sync (optional, Supabase free tier)
Run this in the Supabase SQL editor:

```sql
create table progress (sync_key text primary key, data jsonb not null, updated_at timestamptz default now());
alter table progress enable row level security;
-- each request can only read and write the row whose key matches its x-sync-key header
create policy own_row on progress for all to anon
  using (sync_key = current_setting('request.headers', true)::json->>'x-sync-key')
  with check (sync_key = current_setting('request.headers', true)::json->>'x-sync-key');
```

In the app's Settings, enter the project URL, the anon key and a sync key. Generate the sync key once, then enter the same one on your phone. The newest save wins. Without Supabase, progress stays in that browser's localStorage.

## What enforces "unforgiving"
- **Coach:** any move that loses more than 1.0 pawn (0.5 once you reach 1400) stops the game. The engine plays out the refutation, and you can't continue until you find a move that holds. Every halted position goes into the drill queue.
- **Drills:** come from blunders in your Chess.com games, coach halts and missed puzzles. A drill retires after 3 clean solves in a row, spaced 10 min / 1 day / 3 days, and any miss resets it. While drills are due, skill-tree modules and coach games stay locked.
- **Zetamac gates:** a fixed count in a fixed time with zero typos. Failing a gate locks retries until you finish a weakness sprint, which draws 70% of its problems from your slowest 20% of problem types. At 100 or more, gate times shrink 15% and sprints drop to 30s.
- **Completion:** 1500+ verified on Chess.com and 120+ on the standard test, each on 3 separate days.

Self-check: open `index.html#test` and look at the console.
