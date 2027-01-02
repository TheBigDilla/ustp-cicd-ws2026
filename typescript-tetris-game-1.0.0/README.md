# Vector Blocks

A polished, browser-playable Tetris game built with TypeScript. Stack pieces, clear lines, and see how long you can keep the board alive.

## Run locally

```sh
npm install
npm run dev
```

Vite prints a local URL where you can play. To create and preview a production build:

```sh
npm run build
npm run preview
```

## How to play

| Action | Keys |
| --- | --- |
| Move | ← / → (or A / D) |
| Soft drop | ↓ (or S) |
| Rotate | ↑ / X (or W) |
| Hard drop | Space |
| Hold piece | C (or Shift) |
| Use slow motion | V or the slow-motion button |
| Zap the bottom row | Z or the zap button |
| Pause / resume | P (or Escape) |
| Restart after game over | Enter |

On small screens, use the touch controls below the board. The settings panel can disable the ghost piece, sound effects, combo bonus, lock delay, gravity flip, rare bomb pieces, boss pieces, shapeshifter, rising rows, ice blocks, bonus items, and wind gusts; Wanderer mode can be enabled separately. In Wanderer mode, a small character walks across the stack, climbs one cell when blocked, falls when unsupported, and turns around at the board edges. A line clear that removes its support can open a path beneath it; the Wanderer falls into the gap and makes a brief jump of surprise. Guide the Wanderer to the door on either bottom edge to clear the stage and reveal another door. The Wanderer has three hearts; a piece locking on it or a fall longer than three cells costs one heart, and losing all hearts ends the run. Bonus blocks appear as gems in Wanderer mode; walking over one collects it without removing its block, and line clears do not collect it. Each gem adds to the bonus-item counter. In Classic mode, clearing a line collects bonus items as before. Spend one with V or the slow-motion button to halve gravity speed for ten seconds, or use Z or the zap button to clear occupied cells in the bottom row. A bomb clears occupied cells in a 3 × 3 area when it lands. A solid 3 × 3 boss piece appears whenever you reach a level divisible by five. With lock delay enabled, a grounded piece stays adjustable for half a second before it locks. Every ten cleared lines, gravity reverses for one piece; the down key or touch control follows the active gravity direction. With shapeshifter enabled, a falling piece tries a new shape every second, but keeps its current shape if the new one would overlap the stack. With rising rows enabled, a row with one gap pushes up from the bottom every 30 seconds; the run ends if the stack reaches the top or the row reaches the active piece. With ice blocks enabled, some locked cells survive the first line clear and break on the next; they are marked with a frosty overlay. The active slow-motion effect is shown above the board. With wind enabled, a warning shows the gust's direction before it pushes the active piece one cell every 20 seconds; the piece stays put if blocked. The game also includes a seven-piece randomizer, a hold slot, a five-piece preview, level progression, and a locally saved high score.
