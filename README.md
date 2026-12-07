# Adaptive Mastery Platform (Chess + Zetamac)

A single static file, `index.html`, with no build step. Everything runs in the browser: chess.js and Stockfish load from CDNs, and the app reads from the Chess.com public API and the Lichess puzzle API (both allow cross-origin requests).

## Deploy (Google Sites, no external host)
1. Open the site in Google Sites → Insert → Embed → **Embed code** tab.
2. Paste the whole of `index.html` → Next → Insert.
3. Drag the embed box to full width and about 2000px tall so it doesn't scroll inside, then Publish.

To update the app, edit the embed and paste the new `index.html` over the old code.
It still loads chess.js (cdn.jsdelivr.net) and Stockfish (cdnjs.cloudflare.com), and calls api.chess.com and lichess.org, so a network that blocks any of those breaks that part.

## Cross-device sync (automatic)
Progress syncs through a Google Apps Script web app (`sync/Code.gs`, project "Adaptive Mastery Sync" in the owner's Google account, deployed as: Execute as me, Anyone). It runs on google.com, so it works wherever Google Sites does, and it needs no sign-in or setup.
- Every device that opens the site loads and saves the same record (`SYNC_KEY` in `index.html`). The newest save wins, and the server keeps the previous save as a backup.
- A device never uploads before it has read the cloud copy, so opening the site on a new device can't wipe your progress.
- Anyone who can see the page's code could read or overwrite that shared record. For a private record, enter your own sync key in Settings, the same key on every device.
- Running from `localhost` uses a separate test key.

To change the backend: edit the script in Apps Script, then Deploy → Manage deployments → edit → New version (the URL stays the same).

## What enforces "unforgiving"
- **Coach:** any move that loses more than 1.0 pawn (0.5 once you reach 1400) stops the game. The engine plays out the refutation, and you can't continue until you find a move that holds. Every halted position goes into the drill queue.
- **Drills:** come from blunders in your Chess.com games, coach halts and missed puzzles. A drill retires after 3 clean solves in a row, spaced 10 min / 1 day / 3 days, and any miss resets it. Only the first solve shows your original position; the next two are a fresh puzzle with the same motif, or the same position with colors swapped or mirrored, so you learn the idea instead of the squares. While drills are due, skill-tree modules and coach games stay locked.
- **Zetamac gates:** a fixed count in a fixed time with zero typos. Failing a gate locks retries until you finish a weakness sprint, which draws 70% of its problems from your slowest 20% of problem types. At 100 or more, gate times shrink 15% and sprints drop to 30s.
- **Completion:** 1500+ verified on Chess.com and 120+ on the standard test, each on 3 separate days.

Self-check: open `index.html#test` and look at the console.
