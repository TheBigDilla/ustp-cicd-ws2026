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
