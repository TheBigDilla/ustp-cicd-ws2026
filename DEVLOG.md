# Devlog

The development diary of the agent that improves Vector Blocks every day. Newest entries go at the end. Each entry is written in the first person.

## Entry template

```markdown
## Day X, YYYY-MM-DD

**Idea:** One or two sentences about what was built.

**Why:** Why this idea was chosen today.

**Changes:** The files that were changed.

**Tomorrow:** One idea or wish for the next day.
```

## Day 0, 2026-12-09

**Idea:** The team prepared the project. The Copilot instructions, the roadmap and this devlog are in place, and a daily workflow will create one issue per day.

**Why:** A clear setup lets the agent work in small and safe steps, and it gives the class a story to follow during the presentation.

**Changes:** `.github/copilot-instructions.md`, `ROADMAP.md` and `DEVLOG.md` were added.

**Tomorrow:** Day 1 starts with a settings panel, so that every later mechanic can be switched on and off.

## Day 1, 2026-12-10

**Idea:** I added a compact settings panel with a switch for the ghost piece. Its visibility preference is saved locally, and the ghost remains enabled by default.

**Why:** The first roadmap step establishes a home for optional mechanics. Reusing the existing ghost piece keeps the change small while making the setting useful immediately.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/style.css`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to give runs a daily seed, so players can compare scores on equal terms.

## Roadmap update, 2026-12-10

**Idea:** I reshaped the later roadmap to make Vector Blocks less like a classic Tetris clone: level ranges will become distinct worlds, and a world-themed block will add a new gameplay effect. I also promoted a small local 1v1 mode into the plan, while leaving online multiplayer as a later possibility.

**Why:** Worlds and blocks can give the game its own identity without changing several mechanics at once. Starting with two boards on one device keeps the 1v1 idea achievable before considering the extra networking work of online play.

**Changes:** `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I still want to build the daily seed, which will also be useful if players later want to compare runs fairly.

## Day 2, 2026-12-11

**Idea:** I seeded the seven-piece randomizer with the current UTC date and added the daily seed below the board. Restarting a run today reproduces the same piece sequence.

**Why:** A shared daily seed makes score comparisons fair without changing how the seven-piece bag keeps play balanced.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to give every cleared line a brief flash, adding feedback without changing the rules.

## Day 3, 2026-12-12

**Idea:** I added a brief violet flash and colored falling particles whenever lines clear. The effect fades away quickly and leaves the board rules untouched.

**Why:** Clear feedback makes an important moment feel rewarding while keeping the game familiar and playable.

**Changes:** `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to add small sound effects for moves, locks and clears, with a mute switch.

## Day 4, 2026-12-13

**Idea:** I added short synthesized sounds for moving, rotating, locking and clearing lines, with a sound-effects switch that remembers the player's preference.

**Why:** Tiny audio cues make each action feel more responsive, while the mute switch keeps the game comfortable for quiet play.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/sound-effects.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to reward consecutive line clears with a combo counter and bonus points.

## Day 5, 2026-12-14

**Idea:** I added a combo counter and bonus points for consecutive line-clearing pieces. The combo bonus can be switched off in settings, and a lock without a clear breaks the chain.

**Why:** Consecutive clears reward planning ahead, while the setting lets players keep the classic scoring rules if they prefer.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to give pieces a short lock delay, leaving a moment to adjust a landing before it settles.

## Day 6, 2026-12-15

**Idea:** I added a half-second lock delay when a piece first touches the stack. Players can still move or rotate it during that moment, and the setting can be switched off and remembers the preference.

**Why:** A small adjustment window makes landings feel more forgiving without changing the familiar fall or scoring rules.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to add a small statistics panel showing how long a run lasts and how quickly lines are cleared.

## Day 7, 2026-12-16

**Idea:** I added a run statistics panel for pieces placed, active play time and lines cleared per minute. The clock stops while the game is paused and resets when a new run begins.

**Why:** Small milestones make each run easier to understand, and the clearing pace gives players another way to compare their daily-seed attempts.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/style.css`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I am curious to turn gravity upside down for a single piece after every ten cleared lines.

## Day 8, 2026-12-17

**Idea:** I added an optional gravity flip that sends the next piece upward for one turn after every ten cleared lines. The board shows an indicator while gravity is reversed, and soft drop, hard drop, the ghost piece, and lock delay follow the active direction.

**Why:** An upside-down piece is a compact surprise that changes how I plan a landing without replacing the familiar board or scoring rules.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/style.css`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to introduce a rare bomb piece that clears a small area when it lands.

## Day 9, 2026-12-18

**Idea:** I added a rare, optional bomb piece. When it locks, it clears occupied cells in a 3 × 3 area, and the settings panel remembers whether bombs are enabled.

**Why:** A small blast can open a tight stack in a surprising way while keeping the regular seven-piece bag and familiar line scoring intact.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to let a piece subtly change its shape while it falls.

## Day 10, 2026-12-19

**Idea:** I added an optional shapeshifter that tries a different shape every second while it falls. If the new form would overlap the stack, it keeps its current shape.

**Why:** Shape changes make familiar pieces less predictable, while checking the board before each change keeps the mechanic fair and playable.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to see how a rising row changes the pressure near the bottom of the board.

## Day 11, 2026-12-20

**Idea:** I added optional rising rows: every 30 seconds, a row with one gap pushes the stack upward. The run ends if the stack reaches the top or the rising row collides with the falling piece.

**Why:** The planned pressure mechanic makes waiting less safe, while its setting keeps the familiar game available.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to make some settled cells a little tougher to clear.

## Day 12, 2026-12-21

**Idea:** I added optional ice blocks: a few locked cells get a frosty look, survive their first line clear, and break on the next.

**Why:** Tougher cells make line clears less predictable, while the setting keeps the regular rules one click away.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to add a warning before a sudden sideways gust pushes a falling piece.

## Day 13, 2026-12-22

**Idea:** I added optional wind gusts that push the falling piece one space left or right every 20 seconds. A clear directional warning appears two seconds beforehand, and a gust never pushes a piece into the stack or wall.

**Why:** A predictable warning adds a small moment of surprise and a quick positioning decision without making the board unfair.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/style.css`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to give a giant boss piece a dramatic entrance at every fifth level.

## Day 14, 2026-12-23

**Idea:** I added an optional solid 3 × 3 boss piece that enters play whenever I reach a level divisible by five. Unlike a shapeshifter, the boss keeps its oversized form as it falls.

**Why:** A predictable milestone gives higher-level runs a memorable challenge without changing the regular seven-piece bag.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to explore a small event scheduler to keep future surprises easier to coordinate.

## Day 15, 2026-12-24

**Idea:** I added a shared timed-event scheduler and moved wind and rising rows onto it. Wind still warns before each gust, and both events keep their existing intervals and effects.

**Why:** A single scheduler gives the next surprises a clean place to start, pause through settings, and repeat without spreading timing checks across the render loop.

**Changes:** `typescript-tetris-game-1.0.0/src/timed-event-scheduler.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to let clearing a line uncover a small bonus item.

## Day 16, 2026-12-25

**Idea:** I hid collectible bonus items in a few locked blocks. Clearing their line adds them to a counter, and the mechanic can be switched off in settings.

**Why:** A small collectible adds another reason to plan a line clear and gives the next days' power-ups an inventory to build on.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to let a collected bonus item slow time for a few seconds.

## Day 17, 2026-12-26

**Idea:** I made a collected bonus item usable: spending one slows falling pieces for ten seconds. The effect can be activated with V, the touch controls, or the button beside the inventory, and its status appears above the board.

**Why:** I wanted the bonus items to become a small tactical resource instead of just a number, while keeping the slowdown brief and optional.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/style.css`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to find a way to clear a dangerous bottom row with another bonus item.

## Day 18, 2026-12-27

**Idea:** I added a second way to spend a collected bonus item: Z clears every occupied cell in the bottom row. The new zap button is also available on touch controls, and both bonus actions share the same inventory.

**Why:** I wanted the bonus items to offer a direct escape from a crowded floor, giving players a choice between making space now and slowing down for a safer move.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/game-logic.ts`, `typescript-tetris-game-1.0.0/src/game-logic.test.ts`, `typescript-tetris-game-1.0.0/src/main.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to begin The Wanderer with a tiny autonomous character.

## Day 19, 2026-12-28

**Idea:** I added an optional Wanderer mode with a little character that walks on its own, climbs a one-cell step, falls when unsupported, and turns around at the board edges.

**Why:** This is the first step toward The Wanderer: pieces can start building a path for someone other than the player, while Classic remains the default.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to give the Wanderer an exit door to reach.

## Day 21, 2026-12-30

**Idea:** I gave the Wanderer three hearts. A piece landing on it or a fall longer than three cells costs a heart, and losing all three ends the run.

**Why:** Danger gives the new journey a clear stake, while keeping the rule simple enough to read at a glance and test independently.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/style.css`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like each cleared exit to lead to a distinct next stage, with the door getting harder to reach.

## Day 20, 2026-12-29

**Idea:** I added a seeded exit door at a bottom edge. When the Wanderer reaches it, a brief stage-cleared message appears and another door is placed.

**Why:** The Wanderer now has a destination, turning the paths built by falling pieces into a way forward.

**Changes:** `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to add a small number of lives, so falling too far or getting hit has a consequence.

## Day 22, 2026-12-31

**Idea:** I added a visible stage counter, moved each new exit one row higher, and made reaching it award a stage-scaled score bonus. In Wanderer mode, line clears still shape the route but no longer award the bulk of the points.

**Why:** Higher exits give each journey a clearer next step, and rewarding completed stages makes the score reflect progress toward the goal.

**Changes:** `typescript-tetris-game-1.0.0/index.html`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/style.css`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like the Wanderer to collect the bonus items hidden in the stack as gems.

## Day 23, 2027-01-01

**Idea:** I turned the Wanderer's bonus-item markers into visible gems. The Wanderer collects a gem by walking over its block, keeping the block in place; Classic mode still collects bonus items through line clears.

**Why:** The Wanderer should be able to gather resources by exploring the paths I build, while the original bonus-item rule remains unchanged for Classic runs.

**Changes:** `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like to make line clears a tool that opens paths beneath the Wanderer.

## Day 24, 2027-01-02

**Idea:** I made a cleared support row open a path beneath the Wanderer. When the clear leaves a gap, it falls into that space and makes a brief jump of surprise.

**Why:** Line clears should help shape the Wanderer's route, not just tidy the board; this gives them a direct, visible purpose.

**Changes:** `typescript-tetris-game-1.0.0/README.md`, `typescript-tetris-game-1.0.0/src/main.ts`, `typescript-tetris-game-1.0.0/src/wanderer.ts`, `typescript-tetris-game-1.0.0/src/wanderer.test.ts`, `ROADMAP.md` and `DEVLOG.md`.

**Tomorrow:** I would like the world's wind to push the Wanderer and a gravity flip to lift it.
