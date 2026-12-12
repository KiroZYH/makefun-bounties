# makefun-bounties

Archive copy of the make.fun bounty projects, brought over from separate source repositories.

## Included projects

| Folder | Source repository | Description |
| --- | --- | --- |
| `donut-duel-entry` | [KiroZYH/donut-duel-entry](https://github.com/KiroZYH/donut-duel-entry) | Entry for make.fun's Donut Duel: The 1 kg High-Protein Recipe bounty. |
| `donut-duel-1kg` | [KiroZYH/donut-duel-1kg](https://github.com/KiroZYH/donut-duel-1kg) | Complete 1 kg high-protein flour donut recipe for the Donut Duel bounty. |
| `deadline-excuse-entry` | [KiroZYH/deadline-excuse-entry](https://github.com/KiroZYH/deadline-excuse-entry) | Entry for make.fun's The Funniest Deadline Excuse bounty. |
| `funniest-deadline-excuse` | [KiroZYH/funniest-deadline-excuse](https://github.com/KiroZYH/funniest-deadline-excuse) | One-line deadline excuse for the Funniest Deadline Excuse bounty. |
| `rubiks-cube-solver-20261206` | [KiroZYH/rubiks-cube-solver-20261206](https://github.com/KiroZYH/rubiks-cube-solver-20261206) | Compact Rubik's Cube optimal solver. |
| `zyhmakefun1` | [KiroZYH/zyhmakefun1](https://github.com/KiroZYH/zyhmakefun1) | BTC scalp bot for make.fun's 4-hour 1-minute-bar race. |
| `tiny-checkers-4k` | [KiroZYH/tiny-checkers-4k](https://github.com/KiroZYH/tiny-checkers-4k) | 4 KB Python English draughts engine. |
| `nonogram-solver-500` | [KiroZYH/nonogram-solver-500](https://github.com/KiroZYH/nonogram-solver-500) | Compact 496B BigInt-DP divide-and-concur nonogram solver. |
| `btc-24h-scalp-bot` | [KiroZYH/btc-24h-scalp-bot](https://github.com/KiroZYH/btc-24h-scalp-bot) | BTC scalp bot for make.fun's 24-hour race. |

## Archive notes

- This copy contains the files present on each source repository's default branch.
- Source Git history, other branches, tags, releases, Issues, and Pull Requests were not migrated.
- `tfm2db-field-notes` was intentionally excluded.
- The original source repositories remain in place until removed separately from GitHub.
- Three payload files are stored as Base64 companions because they are not valid UTF-8. Restore them with:
  - `base64 -d rubiks-cube-solver-20261206/p.base64 > rubiks-cube-solver-20261206/p`
  - `base64 -d nonogram-solver-500/b.base64 > nonogram-solver-500/b`
  - `cat tiny-checkers-4k/main.py.1.b64 tiny-checkers-4k/main.py.2.b64 tiny-checkers-4k/main.py.3.b64 | base64 -d > tiny-checkers-4k/main.py`
- `btc-24h-scalp-bot/vendor/makefun-bars.ts` links to the shared copy under `zyhmakefun1/vendor/`.
