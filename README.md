# Ironpetal Duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Stalkerindie/makefun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Stalkerindie/makefun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Ironpetal Duel is an original two-player fighting game for a desktop browser, built from plain static files with no network requests, no libraries and no external assets. Petra, the Ironpetal — broad, armoured, fighting behind an oversized gauntlet — faces Vesk of the Ninth Bell — slim, scarfed, quick with a dagger — on a lantern-lit rooftop at dusk. Matches are best of three rounds against a 60-second clock.

## What is in the game

- **A complete duel** — title and mode select, round introductions, a 60-second clock, K.O. and time-up endings, round pips, a match winner, pause and rematch.
- **Moves with real ranges** — every attack is data: startup, active and recovery frames, reach in pixels, damage, knockback and stun. The Jab is short and fast, the Roundhouse reaches far but recovers slowly enough to punish, and the Petal Bolt is a meter-costing projectile. Blocking turns damage into chip and reads with a shield arc and sparks.
- **Feel** — hitstop freezes the action for a few frames on every landed strike, heavy hits shake the screen, health bars trail a white ghost of the last hit, combo counters count chained hits, and all sound is synthesised with WebAudio.
- **Three modes** — 1P vs CPU (the CPU reads distance, blocks telegraphed strikes, throws bolts from range and punishes whiffed heavies), 2P versus on one keyboard, and a CPU demo.
- **Two distinct fighters** — Petra hits harder and walks slower; Vesk is faster and lighter. Silhouettes, colours and animation poses differ at a glance.
- **Deterministic screenshot scenes** — `?shot=cover|title|block|ko` stages real simulation moments and sets `window.__shotReady`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Any static server for `game/` also works.

## Controls

| Input | Player 1 | Player 2 |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab | F | , |
| Roundhouse | G | . |
| Petal Bolt | H | / |
| Dash | Left Shift | Right Shift |

Enter starts and rematches, P pauses, Esc returns to the title.
