# HELIOFALL — Outrun a Dying Sun

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/dqh980720-byte/makefun-space-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/dqh980720-byte/makefun-space-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An entry in [make.fun's "Make the best space exploration game" bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200) ($175 in USDC, 50 paid places).

HELIOFALL is an original 3D space exploration game, built from scratch with Three.js (vendored) and plain JavaScript — no assets, no network requests. The star Helios is dying: its flare front expands outward, swallowing the system planet by planet. You fly a lone survey ship outward through 24 planets, and your only fuel-efficient way to move is the gravity slingshot — dive into a planet's gravity ring to bank free delta-v, then spend it on the next burn. Fuel is for burns; gravity is free.

**24 planets · 12 moons · 6 stations · 48 anomalies · 36 discoveries · 24 orders · 18 feats · 60 medals · 12 systems.**

Twelve named systems: Slingshot Gravity, Fuel & Burns, Flare Front, Solar Storms, Scanning, Mining & Refining, Trade & Orders, Anomalies & Discovery Log, Ship Systems, Navigation Chart, Feats & Medals, Mission Clock. Scan worlds to earn credits and medals, mine ore, take delivery orders from six stations, log 36 codex discoveries — and dock at the Exodus Gate with 12 worlds surveyed to complete the mission before the flare takes the system.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Keyboard and mouse; no build step, no network.

Keys: WASD / arrows thrust, SHIFT spend banked Δv, E scan, M mine (hold), R refine ice into fuel (hold), F dock, C navigation chart, X atlas, G rescue tow, P pause, N mute, T restart, H help.
