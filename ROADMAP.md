# Roadmap

This roadmap guides the 30 days of daily development for Vector Blocks. It is a plan and not a contract. The agent may change the order, swap ideas or add better ones. Every change to the plan must be noted in `DEVLOG.md`.

## Vision

A block puzzle that starts with familiar falling-block gameplay and gradually becomes its own game. Days 1 to 18 built a rich falling-block game. From day 19 on, Vector Blocks turns into **The Wanderer**: a small character walks across the stack on its own, and the player builds paths, stairs and bridges with the falling pieces to guide it to the exit. Clearing lines is no longer the goal but a tool. Classic mode stays available, so the presentation can show the whole journey from a familiar game to a new one. Every step of the way is documented.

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
| 1 | Add a settings panel with simple on and off switches for upcoming mechanics | done |
| 2 | Daily seed: pieces come from a seeded random number generator, the seed is shown on screen | done |
| 3 | Line clear animation with a short flash and falling particles | done |
| 4 | Sound effects for move, rotate, lock and clear, with a mute switch | done |
| 5 | Combo counter and a score bonus for clearing lines in a row | done |
| 6 | Lock delay, so pieces can slide briefly before they lock | done |
| 7 | Statistics panel with pieces placed, time played and lines per minute | done |

### Week 2: The first twists

| Day | Idea | Status |
| --- | --- | --- |
| 8 | Gravity flip: after every ten lines gravity reverses for one piece | done |
| 9 | Bomb piece: a rare piece that clears a three by three area when it locks | done |
| 10 | Shapeshifter piece: changes its shape every second while falling | done |
| 11 | Rising rows: a row with one gap appears at the bottom every 30 seconds | done |
| 12 | Ice blocks: some cells need two line clears to disappear | done |
| 13 | Wind: a random sideways push with a clear warning before it happens | done |
| 14 | Boss piece: a giant block that appears at every fifth level | done |

### Week 3: Systems and surprises

| Day | Idea | Status |
| --- | --- | --- |
| 15 | Event scheduler: one place that starts and stops random events, so mechanics plug in cleanly | done |
| 16 | Bonus items hidden in some blocks, collected by clearing their line | done |
| 17 | Bonus item: slow motion for ten seconds | done |
| 18 | Bonus item: zap the bottom row | done |


### Week 4: The Wanderer

On 2026-12-28 the plan for days 19 to 30 was changed. The game turns into **The Wanderer** (see the vision above). The old ideas for these days moved to the parking lot.

| Day | Idea | Status |
| --- | --- | --- |
| 19 | Wanderer mode: a switch in the settings and a small character that stands on the stack and walks one cell at a time. It walks forward, steps up one cell, falls down when there is no ground and turns around at walls. The walking rules live in a new tested module `wanderer.ts` | planned |
| 20 | Exit door: a door appears at a seeded position on the edge of the board. When the wanderer reaches it, the stage is cleared with a short celebration and a new door appears | planned |
| 21 | Danger and lives: the wanderer has three hearts. It loses one when a piece locks on top of it or when it falls more than three cells. Zero hearts ends the game | planned |
| 22 | Stages: a stage counter, each stage places the door higher or farther away, and the score now comes mainly from cleared stages instead of lines | planned |
| 23 | Gems: bonus items from day 16 become gems that the wanderer collects by walking over them | planned |
| 24 | Line clears as a tool: clearing a line under the wanderer lets it fall, so lines open paths, and the wanderer reacts with a short jump of surprise | planned |
| 25 | The world pushes back: wind from day 13 pushes the wanderer one cell, and the gravity flip from day 8 makes it float one row up | planned |
| 26 | Crawler: a small enemy walks on the stack. Touching it costs a heart. Dropping a piece on it removes it | planned |
| 27 | Ladder piece: a rare vertical piece that the wanderer can climb up | planned |
| 28 | Personality: the wanderer shows short thought bubbles when it falls, finds a gem or sees the door, and a first-time intro explains the goal | planned |
| 29 | Title screen: choose between Classic and Wanderer, with a separate best score for each mode | planned |
| 30 | Demo mode for the presentation: the computer places pieces and guides the wanderer by itself, plus final polish | planned |

## Ideas parking lot

Add ideas here when you think of something good but have no day for it yet.

- Moved from the old plan on 2026-12-28: fog that hides the next piece, mirrored controls, world progression with themed blocks, Chaos and Zen modes, local 1v1, replays, sharing a seed code, an accessibility palette and touch controls

- Online multiplayer: consider only after the local 1v1 works; it needs a networking design and should not block the single-player game
- Weekly challenge with a fixed seed
- Achievements, for example "clear four lines with one piece"
- Music that speeds up with the level
- More world-themed blocks, added one at a time so each effect can be tested and balanced
- Balance pass: collect all tuning values in one configuration file and tune them
- About screen that shows the current version and a short summary of the devlog
