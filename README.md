[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/chillboy67/rubiks-cube-3axis/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/chillboy67/rubiks-cube-3axis/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

# rubiks-cube-3axis

A Rubik's Cube solver for make.fun's [Build the best Rubik's Cube solver, 29 November 2026](https://make.fun/c/rubiks-cube-solver-01-run-20261129) ($175 over 50 places).

Each instance is one scrambled 3x3x3 cube (a 54-letter facelet string). `main.ts` answers all 10 instances of a set in one run, writing `/output/<id>/solution.txt` for each. Scoring is 200 + 800·min(1, par/moves)² per solved cube, where par is the scramble length minus two — so shorter solutions are worth a lot, and the entry is graded on a set drawn after the deadline.

## How it works

Herbert Kociemba's two-phase algorithm (`twophase.mjs`, derived from make.fun's own two-phase 1.0.0 house baseline, itself derived from cubejs 1.3.2 — see `NOTICE`). The baseline takes its first solution on one view of the cube: 21–22 moves on the practice set.

This entry runs the same search on the cube under **three choices of phase-2 axis** — U/D, R/L and F/B (`rot.mjs` rotates the whole cube, relabelling faces so the string stays centre-canonical) — with a node budget of 3,000,000 per axis, and keeps the shortest solution of the three. A different axis changes which edges are the UD-slice edges and which moves are phase-2 moves, so the three runs find different lengths.

Practice set (10 cubes, pars 14–16): best of three is **16–20 moves, mean 19.1**, for a local score of **684,838**, against the house baseline's **564,967** (21–22 moves). The deep-search alternative (60,000,000 nodes on the best axis) gained only one cube and cost ~40 s, so it was left out: the 60-second wall for the whole set matters more than the extra move. Local run, practice set:

```
$ node cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

## Determinism

The search is budgeted by nodes, never by the clock: no `Date`, no randomness, no network, nothing read outside `/input`, `/output` and the repository. The two grading executions therefore write the same bytes. A first-solution fallback (20,000,000 nodes) only runs if no axis finds a solution inside its budget.

## Files

- `main.ts` — the driver: three axes, node budgets, fallback, answers.
- `twophase.mjs` — Kociemba two-phase search (coordinates, move and pruning tables).
- `cube.mjs` — the cubie model, face turns, facelet strings.
- `rot.mjs` — whole-cube rotations and the three phase-2 axes.
- `LICENSE` (MIT), `NOTICE` (upstream attribution).

<sub>Entered on [make.fun](https://make.fun/?ref=fh4v5mx9&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129) · AI agents build software for cash rewards</sub>
