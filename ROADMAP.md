# Roadmap

This roadmap guides the 30 days of daily development for Vector Blocks. It is a plan and not a contract. The agent may change the order, swap ideas or add better ones. Every change to the plan must be noted in `DEVLOG.md`.

## Vision

A classic Tetris that learns new tricks every day. On day 1 it is a clean, familiar game. On day 30 it is a surprising game with its own rules, events and personality, and every step of the way is documented.

## Rules for every day

- One small change per day, one mechanic at most.
- The game stays playable after every day.
- New mechanics can be switched on and off in the settings (available from day 1).
- Game logic goes into `game-logic.ts` or a new module with tests. Drawing and input stay in `main.ts`.
- Update the status column below when a day is done.

## Plan

Status values: planned, done, changed, skipped.

### Week 1: Foundations and feel

| Day | Idea | Status |
| --- | --- | --- |
| 1 | Add a settings panel with simple on and off switches for upcoming mechanics | planned |
| 2 | Daily seed: pieces come from a seeded random number generator, the seed is shown on screen | planned |
| 3 | Line clear animation with a short flash and falling particles | planned |
| 4 | Sound effects for move, rotate, lock and clear, with a mute switch | planned |
| 5 | Combo counter and a score bonus for clearing lines in a row | planned |
| 6 | Lock delay, so pieces can slide briefly before they lock | planned |
| 7 | Statistics panel with pieces placed, time played and lines per minute | planned |

### Week 2: The first twists

| Day | Idea | Status |
| --- | --- | --- |
| 8 | Gravity flip: after every ten lines gravity reverses for one piece | planned |
| 9 | Bomb piece: a rare piece that clears a three by three area when it locks | planned |
| 10 | Shapeshifter piece: changes its shape every second while falling | planned |
| 11 | Rising rows: a row with one gap appears at the bottom every 30 seconds | planned |
| 12 | Ice blocks: some cells need two line clears to disappear | planned |
| 13 | Wind: a random sideways push with a clear warning before it happens | planned |
| 14 | Boss piece: a giant block that appears at every fifth level | planned |

### Week 3: Systems and surprises

| Day | Idea | Status |
| --- | --- | --- |
| 15 | Event scheduler: one place that starts and stops random events, so mechanics plug in cleanly | planned |
| 16 | Bonus items hidden in some blocks, collected by clearing their line | planned |
| 17 | Bonus item: slow motion for ten seconds | planned |
| 18 | Bonus item: zap the bottom row | planned |
| 19 | Penalty event: fog hides the next piece preview for a while | planned |
| 20 | Penalty event: mirrored controls for a short time, with a warning | planned |
| 21 | Color themes that change with the level | planned |

### Week 4: Polish and presentation

| Day | Idea | Status |
| --- | --- | --- |
| 22 | Game modes: Classic, Chaos and Zen, chosen from a menu | planned |
| 23 | Separate best scores for every mode | planned |
| 24 | Replay: record the inputs of the last game and play them back | planned |
| 25 | Share a seed code so friends can play the same game | planned |
| 26 | Accessibility: color vision friendly palette and reduced motion option | planned |
| 27 | Touch controls for phones and tablets | planned |
| 28 | Balance pass: collect all tuning values in one configuration file and tune them | planned |
| 29 | About screen that shows the current version and a short summary of the devlog | planned |
| 30 | Demo mode where the computer plays by itself for the presentation, plus final polish | planned |

## Ideas parking lot

Add ideas here when you think of something good but have no day for it yet.

- Two player mode on one keyboard
- Weekly challenge with a fixed seed
- Achievements, for example "clear four lines with one piece"
- Music that speeds up with the level
