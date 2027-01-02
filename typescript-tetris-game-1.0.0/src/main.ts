
import './style.css';

import {
  COLUMNS,
  ROWS,
  SHAPES,
  clearBombArea,
  clearBottomRow,
  createBoard,
  createPiece,
  createSeededRandom,
  getPieceShape,
  createLineClearParticles,
  createBonusCell,
  getComboBonus,
  getNextCombo,
  crossesBossLevelMilestone,
  crossesGravityFlipMilestone,
  formatPlayTime,
  getGravityDirection,
  getGravitySpawnY,
  getLinesPerMinute,
  clearCompletedLines,
  createIceCell,
  isIceCell,
  isBonusCell,
  RISING_ROW_INTERVAL_MS,
  raiseBoard,
  pushPiece,
  getDropInterval,
  SLOW_MOTION_DURATION_MS,
  SHAPESHIFT_INTERVAL_MS,
  WIND_INTERVAL_MS,
  WIND_WARNING_MS,
  shapeshiftPiece,
  updateLockDelay,
  collision,
  rotate,
  getGhostY,
  shouldSpawnBomb,
  shouldSpawnIceCell,
  shouldSpawnBonusItem,
} from './game-logic';
import { TimedEventScheduler } from './timed-event-scheduler';
import { getSoundProfile } from './sound-effects';
import {
  advanceWanderer,
  collectWandererGems,
  createExitDoor,
  createWanderer,
  createWandererHealth,
  damageWanderer,
  getWandererStageReward,
  hasClearedPathBelowWanderer,
  hasReachedExit,
  pieceOverlapsWanderer,
  WANDERER_MAX_LIVES,
  WANDERER_STEP_INTERVAL_MS,
  WANDERER_SURPRISE_DURATION_MS,
} from './wanderer';


import type { Board, ClearParticle, ClearedLine, Piece, PieceType } from './game-logic';
import type { SoundEffect } from './sound-effects';

const CELL = 30;

const COLORS: Record<PieceType, [string, string]> = {
  I: ['#39d8ef', '#1199c4'],
  O: ['#ffd166', '#e89a35'],
  T: ['#b78aff', '#8053d6'],
  S: ['#63e6a4', '#28aa78'],
  Z: ['#ff6b85', '#d83c65'],
  J: ['#5b9cff', '#3864d8'],
  L: ['#ffad61', '#e5773b'],
  B: ['#ff6b4a', '#b92d43'],
  G: ['#ffd166', '#b97818'],
};

// Sucht ein HTML-Element und wirft einen Fehler,
// falls das Element im HTML nicht vorhanden ist.
function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`HTML element not found: ${selector}`);
  }

  return element;
}

// Stellt sicher, dass ein Canvas-Kontext verfügbar ist.
function getCanvasContext(
  canvas: HTMLCanvasElement
): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas rendering is unavailable.');
  }

  return ctx;
}

// HTML-Elemente
const gameCanvas = getElement<HTMLCanvasElement>('#game-canvas');
const holdCanvas = getElement<HTMLCanvasElement>('#hold-canvas');
const nextCanvas = getElement<HTMLCanvasElement>('#next-canvas');

const overlay = getElement<HTMLDivElement>('#overlay');
const overlayKicker = getElement<HTMLSpanElement>('#overlay-kicker');
const overlayTitle = getElement<HTMLElement>('#overlay-title');
const overlayCopy = getElement<HTMLSpanElement>('#overlay-copy');
const overlayButton = getElement<HTMLButtonElement>('#overlay-button');

const scoreElement = getElement<HTMLElement>('#score');
const bestElement = getElement<HTMLElement>('#best');
const levelElement = getElement<HTMLElement>('#level');
const linesElement = getElement<HTMLElement>('#lines');
const comboElement = getElement<HTMLElement>('#combo');
const bonusItemsElement = getElement<HTMLElement>('#bonus-items');
const slowMotionButton = getElement<HTMLButtonElement>('#slow-motion-button');
const bottomRowZapButton = getElement<HTMLButtonElement>('#bottom-row-zap-button');
const piecesPlacedElement = getElement<HTMLElement>('#pieces-placed');
const playTimeElement = getElement<HTMLElement>('#play-time');
const linesPerMinuteElement = getElement<HTMLElement>('#lines-per-minute');
const holdStatus = getElement<HTMLElement>('#hold-status');
const ghostToggle = getElement<HTMLInputElement>('#ghost-toggle');
const soundToggle = getElement<HTMLInputElement>('#sound-toggle');
const comboToggle = getElement<HTMLInputElement>('#combo-toggle');
const lockDelayToggle = getElement<HTMLInputElement>('#lock-delay-toggle');
const gravityFlipToggle = getElement<HTMLInputElement>('#gravity-flip-toggle');
const shapeshifterToggle = getElement<HTMLInputElement>('#shapeshifter-toggle');
const bombToggle = getElement<HTMLInputElement>('#bomb-toggle');
const bossToggle = getElement<HTMLInputElement>('#boss-toggle');
const risingRowsToggle = getElement<HTMLInputElement>('#rising-rows-toggle');
const iceToggle = getElement<HTMLInputElement>('#ice-toggle');
const bonusItemsToggle = getElement<HTMLInputElement>('#bonus-items-toggle');
const wandererToggle = getElement<HTMLInputElement>('#wanderer-toggle');
const wandererLivesStatus = getElement<HTMLElement>('#wanderer-lives');
const wandererStageStatus = getElement<HTMLElement>('#wanderer-stage');
const gravityStatus = getElement<HTMLElement>('#gravity-status');
const windStatus = getElement<HTMLElement>('#wind-status');
const slowMotionStatus = getElement<HTMLElement>('#slow-motion-status');
const dailySeedElement = getElement<HTMLElement>('#daily-seed');

// Canvas-Kontexte
const context = getCanvasContext(gameCanvas);
const holdContext = getCanvasContext(holdCanvas);
const nextContext = getCanvasContext(nextCanvas);

const dailySeed = new Date().toISOString().slice(0, 10);
let random = createSeededRandom(dailySeed);
const iceRandom = createSeededRandom(`${dailySeed}-ice`);
let bonusRandom = createSeededRandom(`${dailySeed}-bonus`);
const windRandom = createSeededRandom(`${dailySeed}-wind`);
let bombEnabled = readBombSetting();
let bossEnabled = readBossSetting();
let iceEnabled = readIceSetting();
let bonusItemsEnabled = readBonusSetting();
let windEnabled = readWindSetting();
dailySeedElement.textContent = dailySeed;

let board: Board = createBoard();
let bag: PieceType[] = [];
let upcoming: PieceType[] = [];
let active: Piece = createPiece(drawFromBag());
let held: PieceType | null = null;
let canHold = true;
let score = 0;
let lines = 0;
let combo = 0;
let bonusItemsCollected = 0;
let slowMotionUntil = 0;
let piecesPlaced = 0;
let playedTimeMs = 0;
let playSegmentStartedAt = performance.now();
let lastStatsUpdate = 0;
let level = 1;
let best = readBest();
let paused = false;
let gameOver = false;
let lastDrop = 0;
let lockStartedAt: number | null = null;
let shapeShiftStartedAt = performance.now();
let animationFrame = 0;
let ghostEnabled = readGhostSetting();
let soundEnabled = readSoundSetting();
let comboEnabled = readComboSetting();
let lockDelayEnabled = readLockDelaySetting();
let gravityFlipEnabled = readGravityFlipSetting();
let shapeshifterEnabled = readShapeshifterSetting();
let risingRowsEnabled = readRisingRowsSetting();
let wandererEnabled = readWandererSetting();
let wanderer = createWanderer();
let wandererHealth = createWandererHealth();
let lastWandererStep = performance.now();
let exitRandom = createSeededRandom(`${dailySeed}-exit`);
let wandererStage = 1;
let exitDoor = createExitDoor(exitRandom, wanderer, wandererStage);
let stageCelebrationUntil = 0;
let wandererSurprisedUntil = 0;
let windDirection: -1 | 1 = windRandom() < 0.5 ? -1 : 1;
let gravityFlipped = false;
let gravityFlipPending = false;
let audioContext: AudioContext | null = null;
let lineClearEffect: { rows: number[]; particles: ClearParticle[]; startedAt: number } | null = null;

const eventScheduler = new TimedEventScheduler([
  {
    id: 'wind',
    intervalMs: WIND_INTERVAL_MS,
    warningMs: WIND_WARNING_MS,
    enabled: () => windEnabled,
    onWarning: (secondsLeft) => {
      if (secondsLeft === null) {
        windStatus.hidden = true;
        return;
      }
      windStatus.textContent = `WIND ${windDirection < 0 ? '←' : '→'} IN ${secondsLeft}`;
      windStatus.hidden = false;
    },
    onTrigger: () => {
      const pushed = pushPiece(
        active,
        board,
        windDirection,
        getGravityDirection(gravityFlipped),
      );
      if (pushed !== active) {
        active = pushed;
        lockStartedAt = null;
      }
      windDirection = windRandom() < 0.5 ? -1 : 1;
    },
  },
  {
    id: 'rising-rows',
    intervalMs: RISING_ROW_INTERVAL_MS,
    enabled: () => risingRowsEnabled,
    onTrigger: () => {
      if (
        raiseBoard(board, Math.floor(random() * COLUMNS)) ||
        collision(
          active,
          board,
          0,
          0,
          active.matrix,
          getGravityDirection(gravityFlipped),
        )
      ) {
        finishGame();
      }
    },
  },
]);

ghostToggle.checked = ghostEnabled;
ghostToggle.addEventListener('change', () => {
  ghostEnabled = ghostToggle.checked;

  try {
    localStorage.setItem('vector-blocks-ghost', String(ghostEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

soundToggle.checked = soundEnabled;
soundToggle.addEventListener('change', () => {
  soundEnabled = soundToggle.checked;

  try {
    localStorage.setItem('vector-blocks-sound', String(soundEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

comboToggle.checked = comboEnabled;
comboToggle.addEventListener('change', () => {
  comboEnabled = comboToggle.checked;
  combo = 0;
  updateStats();

  try {
    localStorage.setItem('vector-blocks-combo', String(comboEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

lockDelayToggle.checked = lockDelayEnabled;
lockDelayToggle.addEventListener('change', () => {
  lockDelayEnabled = lockDelayToggle.checked;
  lockStartedAt = null;

  try {
    localStorage.setItem('vector-blocks-lock-delay', String(lockDelayEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

gravityFlipToggle.checked = gravityFlipEnabled;
gravityFlipToggle.addEventListener('change', () => {
  gravityFlipEnabled = gravityFlipToggle.checked;

  try {
    localStorage.setItem('vector-blocks-gravity-flip', String(gravityFlipEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

shapeshifterToggle.checked = shapeshifterEnabled;
shapeshifterToggle.addEventListener('change', () => {
  shapeshifterEnabled = shapeshifterToggle.checked;
  shapeShiftStartedAt = performance.now();

  try {
    localStorage.setItem('vector-blocks-shapeshifter', String(shapeshifterEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

bombToggle.checked = bombEnabled;
bombToggle.addEventListener('change', () => {
  bombEnabled = bombToggle.checked;

  try {
    localStorage.setItem('vector-blocks-bomb', String(bombEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

bossToggle.checked = bossEnabled;
bossToggle.addEventListener('change', () => {
  bossEnabled = bossToggle.checked;

  try {
    localStorage.setItem('vector-blocks-boss', String(bossEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

risingRowsToggle.checked = risingRowsEnabled;
risingRowsToggle.addEventListener('change', () => {
  risingRowsEnabled = risingRowsToggle.checked;
  const elapsedMs = playedTimeMs + (
    !paused && !gameOver
      ? Math.max(0, performance.now() - playSegmentStartedAt)
      : 0
  );
  eventScheduler.resetEvent('rising-rows', elapsedMs);

  try {
    localStorage.setItem('vector-blocks-rising-rows', String(risingRowsEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

iceToggle.checked = iceEnabled;
iceToggle.addEventListener('change', () => {
  iceEnabled = iceToggle.checked;

  try {
    localStorage.setItem('vector-blocks-ice', String(iceEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

bonusItemsToggle.checked = bonusItemsEnabled;
bonusItemsToggle.addEventListener('change', () => {
  bonusItemsEnabled = bonusItemsToggle.checked;

  try {
    localStorage.setItem('vector-blocks-bonus-items', String(bonusItemsEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

slowMotionButton.addEventListener('click', activateSlowMotion);
bottomRowZapButton.addEventListener('click', activateBottomRowZap);

const windToggle = getElement<HTMLInputElement>('#wind-toggle');
windToggle.checked = windEnabled;
windToggle.addEventListener('change', () => {
  windEnabled = windToggle.checked;
  const elapsedMs = playedTimeMs + (
    !paused && !gameOver
      ? Math.max(0, performance.now() - playSegmentStartedAt)
      : 0
  );
  eventScheduler.resetEvent('wind', elapsedMs);
  windStatus.hidden = true;

  try {
    localStorage.setItem('vector-blocks-wind', String(windEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

wandererToggle.checked = wandererEnabled;
updateWandererLives();
wandererToggle.addEventListener('change', () => {
  wandererEnabled = wandererToggle.checked;
  wanderer = createWanderer();
  wandererHealth = createWandererHealth();
  wandererStage = 1;
  lastWandererStep = performance.now();
  wandererSurprisedUntil = 0;
  exitRandom = createSeededRandom(`${dailySeed}-exit`);
  exitDoor = createExitDoor(exitRandom, wanderer, wandererStage);
  stageCelebrationUntil = 0;
  updateWandererLives();
  updateStats();

  try {
    localStorage.setItem('vector-blocks-wanderer', String(wandererEnabled));
  } catch {
    // Storage can be unavailable in private browsing.
  }
});

function playSound(effect: SoundEffect): void {
  if (!soundEnabled || !window.AudioContext) return;

  try {
    audioContext ??= new window.AudioContext();
  } catch {
    return;
  }

  const context = audioContext;
  const play = () => {
    if (!soundEnabled) return;

    const startAt = context.currentTime + 0.01;

    getSoundProfile(effect).forEach((note) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const noteStart = startAt + note.delay;

      oscillator.type = note.waveform;
      oscillator.frequency.setValueAtTime(note.frequency, noteStart);
      gain.gain.setValueAtTime(0.001, noteStart);
      gain.gain.setValueAtTime(0.06, noteStart + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + note.duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + note.duration);
    });
  };

  if (context.state === 'suspended') {
    void context.resume().then(play).catch(() => undefined);
  } else {
    play();
  }
}

function refillBag(): void {
  const types = Object.keys(SHAPES) as PieceType[];

  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }

  bag.push(...types);
}

function drawFromBag(): PieceType {
  if (bombEnabled && shouldSpawnBomb(random())) return 'B';
  if (bag.length === 0) refillBag();
  return bag.pop()!;
}

function fillUpcoming(): void {
  while (upcoming.length < 6) {
    upcoming.push(drawFromBag());
  }
}

function createFallingPiece(type: PieceType): Piece {
  const piece = createPiece(type);
  piece.y = getGravitySpawnY(piece.matrix.length, gravityFlipped);
  return piece;
}

function updateGravityStatus(): void {
  gravityStatus.hidden = !gravityFlipped;
}

function spawnNext(activatePendingGravity = true): void {
  fillUpcoming();

  if (activatePendingGravity) {
    gravityFlipped = gravityFlipPending && gravityFlipEnabled;
    gravityFlipPending = false;
  }

  active = createFallingPiece(upcoming.shift()!);
  shapeShiftStartedAt = performance.now();
  lockStartedAt = null;
  fillUpcoming();
  updateGravityStatus();

  canHold = true;
  holdStatus.textContent = 'SAVE FOR LATER';

  if (collision(active, board, 0, 0, active.matrix, getGravityDirection(gravityFlipped))) {
    finishGame();
  }
}

function rotateActive(): void {
  if (paused || gameOver) return;

  const rotated = rotate(active.matrix);

  for (const offset of [0, -1, 1, -2, 2]) {
    if (!collision(active, board, offset, 0, rotated, getGravityDirection(gravityFlipped))) {
      active.matrix = rotated;
      active.x += offset;
      playSound('rotate');
      return;
    }
  }
}

function move(dx: number, dy: number): boolean {
  const gravityDirection = getGravityDirection(gravityFlipped);

  if (paused || gameOver || collision(active, board, dx, dy, active.matrix, gravityDirection)) {
    return false;
  }

  active.x += dx;
  active.y += dy;

  if (dy === 0) playSound('move');
  if (dy === gravityDirection) score += 1;

  return true;
}

function softDrop(): void {
  move(0, getGravityDirection(gravityFlipped));
}

function holdPiece(): void {
  if (paused || gameOver || !canHold) return;

  const currentType = active.type;

  if (held) {
    active = createFallingPiece(held);
    shapeShiftStartedAt = performance.now();
    held = currentType;
    lockStartedAt = null;

    if (collision(active, board, 0, 0, active.matrix, getGravityDirection(gravityFlipped))) {
      finishGame();
    }
  } else {
    held = currentType;
    spawnNext(false);
  }

  canHold = false;
  holdStatus.textContent = 'HOLD USED';
}

function hardDrop(): void {
  if (paused || gameOver) return;

  const gravityDirection = getGravityDirection(gravityFlipped);
  let distance = 0;

  while (!collision(active, board, 0, gravityDirection, active.matrix, gravityDirection)) {
    active.y += gravityDirection;
    distance += 1;
  }

  score += distance * 2;
  lockPiece();
}

function lockPiece(): void {
  playSound('lock');
  piecesPlaced += 1;
  let wandererLostAllLives = false;

  if (wandererEnabled && pieceOverlapsWanderer(active, wanderer)) {
    wandererHealth = damageWanderer(wandererHealth);
    updateWandererLives();
    wandererLostAllLives = wandererHealth.lives === 0;
  }

  if (active.type === 'B') {
    if (clearBombArea(board, active.x, active.y) > 0) playSound('clear');
  } else {
    for (let y = 0; y < active.matrix.length; y++) {
      for (let x = 0; x < active.matrix[y].length; x++) {
        if (!active.matrix[y][x]) continue;

        const boardY = active.y + y;
        const boardX = active.x + x;

        if (boardY >= 0) {
          const hasBonus = shouldSpawnBonusItem(bonusRandom()) && bonusItemsEnabled;
          board[boardY][boardX] = iceEnabled && shouldSpawnIceCell(iceRandom())
            ? createIceCell(active.type, hasBonus)
            : hasBonus ? createBonusCell(active.type) : active.type;
        }
      }
    }
  }

  const result = clearCompletedLines(board);
  board = result.board;
  if (!wandererEnabled) bonusItemsCollected += result.collectedBonusItems;
  const clearedLines: ClearedLine[] = result.clearedLines;

  const cleared = clearedLines.length;

  if (cleared > 0) {
    playSound('clear');
    if (
      wandererEnabled &&
      hasClearedPathBelowWanderer(
        wanderer,
        board,
        clearedLines.map(({ y }) => y),
      )
    ) {
      wandererSurprisedUntil = performance.now() + WANDERER_SURPRISE_DURATION_MS;
    }
    lineClearEffect = {
      rows: clearedLines.map(({ y }) => y),
      particles: createLineClearParticles(clearedLines),
      startedAt: performance.now(),
    };
  }

  const rewards = [0, 100, 300, 500, 800];

  if (cleared > 0) {
    combo = comboEnabled ? getNextCombo(combo, cleared) : 0;
    if (!wandererEnabled) {
      score += (rewards[cleared] ?? 800) * level
        + (comboEnabled ? getComboBonus(combo, level) : 0);
    }
    const previousLines = lines;
    const previousLevel = level;
    lines += cleared;
    if (gravityFlipEnabled && crossesGravityFlipMilestone(previousLines, lines)) {
      gravityFlipPending = true;
    }
    level = Math.floor(lines / 10) + 1;
    if (bossEnabled && crossesBossLevelMilestone(previousLevel, level)) {
      upcoming.unshift('G');
    }
  } else {
    combo = getNextCombo(combo, cleared);
  }

  updateStats();
  if (wandererLostAllLives) finishGame();
  else spawnNext();
}

function finishGame(): void {
  playedTimeMs += Math.max(0, performance.now() - playSegmentStartedAt);
  gameOver = true;
  best = Math.max(best, score);

  try {
    localStorage.setItem('vector-blocks-best', String(best));
  } catch {
    // Storage can be unavailable in private browsing.
  }

  if (wandererEnabled && wandererHealth.lives === 0) {
    showOverlay(
      'WANDERER LOST',
      'The path was too dangerous.',
      'Every great journey can start again.',
      'TRY AGAIN',
      restart
    );
  } else {
    showOverlay(
      'RUN COMPLETE',
      'That was a good one.',
      'Every great run starts with another.',
      'PLAY AGAIN',
      restart
    );
  }

  updateStats();
}

function readBest(): number {
  try {
    const saved = Number(localStorage.getItem('vector-blocks-best'));
    return Number.isFinite(saved) ? saved : 0;
  } catch {
    return 0;
  }
}

function readGhostSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-ghost') !== 'false';
  } catch {
    return true;
  }
}

function readSoundSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-sound') !== 'false';
  } catch {
    return true;
  }
}

function readComboSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-combo') !== 'false';
  } catch {
    return true;
  }
}

function readLockDelaySetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-lock-delay') !== 'false';
  } catch {
    return true;
  }
}

function readGravityFlipSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-gravity-flip') !== 'false';
  } catch {
    return true;
  }
}

function readShapeshifterSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-shapeshifter') !== 'false';
  } catch {
    return true;
  }
}

function readBombSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-bomb') !== 'false';
  } catch {
    return true;
  }
}

function readBossSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-boss') !== 'false';
  } catch {
    return true;
  }
}

function readRisingRowsSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-rising-rows') !== 'false';
  } catch {
    return true;
  }
}

function readIceSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-ice') !== 'false';
  } catch {
    return true;
  }
}

function readBonusSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-bonus-items') !== 'false';
  } catch {
    return true;
  }
}

function readWindSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-wind') !== 'false';
  } catch {
    return true;
  }
}

function readWandererSetting(): boolean {
  try {
    return localStorage.getItem('vector-blocks-wanderer') === 'true';
  } catch {
    return false;
  }
}

function updateStats(): void {
  scoreElement.textContent = String(score).padStart(6, '0');
  bestElement.textContent = String(best).padStart(6, '0');
  levelElement.textContent = String(level).padStart(2, '0');
  linesElement.textContent = String(lines).padStart(2, '0');
  comboElement.textContent = String(combo).padStart(2, '0');
  bonusItemsElement.textContent = String(bonusItemsCollected).padStart(2, '0');
  slowMotionButton.disabled = bonusItemsCollected === 0 || paused || gameOver;
  bottomRowZapButton.disabled = bonusItemsCollected === 0 || paused || gameOver;
  wandererStageStatus.hidden = !wandererEnabled;
  wandererStageStatus.textContent = `STAGE ${String(wandererStage).padStart(2, '0')}`;
  const elapsedMs = playedTimeMs + (
    !paused && !gameOver
      ? Math.max(0, performance.now() - playSegmentStartedAt)
      : 0
  );
  piecesPlacedElement.textContent = String(piecesPlaced).padStart(2, '0');
  playTimeElement.textContent = formatPlayTime(elapsedMs);
  linesPerMinuteElement.textContent = getLinesPerMinute(lines, elapsedMs).toFixed(1);
}

function showOverlay(
  kicker: string,
  title: string,
  copy: string,
  buttonText: string,
  action: () => void
): void {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayCopy.textContent = copy;
  overlayButton.innerHTML = `${buttonText} <span>→</span>`;
  overlayButton.onclick = action;
  overlay.hidden = false;
}

function togglePause(): void {
  if (gameOver) return;

  const now = performance.now();

  if (paused) {
    playSegmentStartedAt = now;
  } else {
    playedTimeMs += Math.max(0, now - playSegmentStartedAt);
  }

  paused = !paused;

  if (paused) {
    showOverlay(
      'TAKE A MOMENT',
      'Take a breath.',
      'Your stack will be right here.',
      'RESUME GAME',
      togglePause
    );
  } else {
    overlay.hidden = true;
  }

  shapeShiftStartedAt = now;
  lockStartedAt = null;
  lastDrop = now;
  updateStats();
}

function restart(): void {
  board = createBoard();
  bag = [];
  upcoming = [];
  random = createSeededRandom(dailySeed);
  bonusRandom = createSeededRandom(`${dailySeed}-bonus`);
  held = null;
  canHold = true;
  score = 0;
  lines = 0;
  combo = 0;
  bonusItemsCollected = 0;
  slowMotionUntil = 0;
  piecesPlaced = 0;
  playedTimeMs = 0;
  playSegmentStartedAt = performance.now();
  lastStatsUpdate = playSegmentStartedAt;
  level = 1;
  paused = false;
  gameOver = false;
  wanderer = createWanderer();
  wandererHealth = createWandererHealth();
  wandererStage = 1;
  wandererSurprisedUntil = 0;
  updateWandererLives();
  lastWandererStep = performance.now();
  exitRandom = createSeededRandom(`${dailySeed}-exit`);
  exitDoor = createExitDoor(exitRandom, wanderer, wandererStage);
  stageCelebrationUntil = 0;
  lockStartedAt = null;
  shapeShiftStartedAt = performance.now();
  lineClearEffect = null;
  gravityFlipped = false;
  gravityFlipPending = false;
  eventScheduler.reset();
  windDirection = windRandom() < 0.5 ? -1 : 1;
  windStatus.hidden = true;
  slowMotionStatus.hidden = true;
  active = createPiece(drawFromBag());
  updateGravityStatus();

  fillUpcoming();

  overlay.hidden = true;
  holdStatus.textContent = 'SAVE FOR LATER';
  lastDrop = performance.now();

  updateStats();
}

function activateSlowMotion(): void {
  if (bonusItemsCollected === 0 || paused || gameOver) return;

  const now = performance.now();
  const elapsedMs = playedTimeMs + Math.max(0, now - playSegmentStartedAt);
  slowMotionUntil = Math.max(slowMotionUntil, elapsedMs) + SLOW_MOTION_DURATION_MS;
  bonusItemsCollected -= 1;
  updateStats();
}

function activateBottomRowZap(): void {
  if (bonusItemsCollected === 0 || paused || gameOver) return;

  if (clearBottomRow(board) > 0) playSound('clear');
  bonusItemsCollected -= 1;
  updateStats();
}

function paintBlock(
  ctx: CanvasRenderingContext2D,
  type: PieceType,
  x: number,
  y: number,
  size: number
): void {
  const [light, dark] = COLORS[type];
  const inset = Math.max(1, size * 0.045);

  const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
  gradient.addColorStop(0, light);
  gradient.addColorStop(1, dark);

  ctx.fillStyle = gradient;
  ctx.fillRect(
    x + inset,
    y + inset,
    size - inset * 2,
    size - inset * 2
  );

  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(
    x + inset * 2,
    y + inset * 2,
    size - inset * 4,
    Math.max(1, size * 0.08)
  );

  ctx.fillStyle = 'rgba(8,12,22,0.16)';
  ctx.fillRect(
    x + inset * 2,
    y + size - inset * 3,
    size - inset * 4,
    Math.max(1, size * 0.06)
  );
}

function drawBoard(time: number): void {
  context.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

  context.fillStyle = '#0c101a';
  context.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  context.strokeStyle = 'rgba(145, 163, 194, 0.075)';
  context.lineWidth = 1;

  for (let x = 0; x <= COLUMNS; x++) {
    context.beginPath();
    context.moveTo(x * CELL + 0.5, 0);
    context.lineTo(x * CELL + 0.5, gameCanvas.height);
    context.stroke();
  }

  for (let y = 0; y <= ROWS; y++) {
    context.beginPath();
    context.moveTo(0, y * CELL + 0.5);
    context.lineTo(gameCanvas.width, y * CELL + 0.5);
    context.stroke();
  }

  board.forEach((row, y) =>
    row.forEach((cell, x) => {
      if (!cell) return;

      const type = isIceCell(cell) || isBonusCell(cell) ? cell.type : cell;
      const px = x * CELL;
      const py = y * CELL;
      paintBlock(context, type, px, py, CELL);

      if (isIceCell(cell)) {
        context.fillStyle = 'rgba(153, 235, 255, 0.35)';
        context.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
        context.strokeStyle = 'rgba(220, 250, 255, 0.85)';
        context.lineWidth = 1.5;
        context.strokeRect(px + 4, py + 4, CELL - 8, CELL - 8);
      }

      if (wandererEnabled && isBonusCell(cell)) {
        context.fillStyle = '#ffd166';
        context.beginPath();
        context.moveTo(px + CELL / 2, py + CELL / 2 - 5);
        context.lineTo(px + CELL / 2 + 5, py + CELL / 2);
        context.lineTo(px + CELL / 2, py + CELL / 2 + 5);
        context.lineTo(px + CELL / 2 - 5, py + CELL / 2);
        context.closePath();
        context.fill();
      }
    })
  );

  if (!gameOver) {
    const gravityDirection = getGravityDirection(gravityFlipped);
    const ghostY = getGhostY(active, board, ghostEnabled, gravityDirection);

    if (ghostY !== null) {
      active.matrix.forEach((row, y) =>
        row.forEach((value, x) => {
          if (!value || ghostY + y < 0) return;

          const px = (active.x + x) * CELL;
          const py = (ghostY + y) * CELL;

          context.strokeStyle = 'rgba(190, 204, 229, 0.32)';
          context.lineWidth = 1;
          context.strokeRect(px + 3.5, py + 3.5, CELL - 7, CELL - 7);
        })
      );
    }

    active.matrix.forEach((row, y) =>
      row.forEach((value, x) => {
        if (value) {
          paintBlock(
            context,
            active.type,
            (active.x + x) * CELL,
            (active.y + y) * CELL,
            CELL
          );
        }
      })
    );
  }

  if (wandererEnabled) {
    drawExitDoor();
    drawWanderer(time);

    if (time < stageCelebrationUntil) {
      context.fillStyle = 'rgba(12, 16, 26, 0.82)';
      context.fillRect(
        30,
        gameCanvas.height / 2 - 24,
        gameCanvas.width - 60,
        48
      );
      context.fillStyle = '#ffd166';
      context.font = 'bold 18px sans-serif';
      context.textAlign = 'center';
      context.fillText(
        'STAGE CLEARED!',
        gameCanvas.width / 2,
        gameCanvas.height / 2 + 6
      );
      context.textAlign = 'start';
    }
  }
}

function drawExitDoor(): void {
  const x = exitDoor.x * CELL;
  const y = exitDoor.y * CELL;

  context.fillStyle = '#7a4d25';
  context.fillRect(x + 6, y + 3, CELL - 12, CELL - 3);
  context.strokeStyle = '#ffd166';
  context.lineWidth = 2;
  context.strokeRect(x + 6, y + 3, CELL - 12, CELL - 3);
  context.fillStyle = '#ffd166';
  context.beginPath();
  context.arc(x + CELL - 11, y + 17, 1.5, 0, Math.PI * 2);
  context.fill();
}

function drawWanderer(time: number): void {
  const x = wanderer.x * CELL;
  const jumpProgress = Math.max(
    0,
    Math.min(
      1,
      (WANDERER_SURPRISE_DURATION_MS - (wandererSurprisedUntil - time))
        / WANDERER_SURPRISE_DURATION_MS,
    ),
  );
  const jumpHeight = Math.sin(jumpProgress * Math.PI) * 7;
  const y = wanderer.y * CELL - jumpHeight;
  const facingX = wanderer.direction === 1 ? 18 : 8;

  context.fillStyle = '#ffd166';
  context.beginPath();
  context.arc(x + 15, y + 9, 6, 0, Math.PI * 2);
  context.fill();
  context.fillRect(x + 9, y + 15, 12, 12);
  context.fillStyle = '#0c101a';
  context.fillRect(x + facingX, y + 7, 2, 2);
}

function updateWandererLives(): void {
  wandererLivesStatus.hidden = !wandererEnabled;
  wandererLivesStatus.textContent = '♥'.repeat(wandererHealth.lives)
    + '♡'.repeat(WANDERER_MAX_LIVES - wandererHealth.lives);
  wandererLivesStatus.setAttribute(
    'aria-label',
    `${wandererHealth.lives} Wanderer lives`
  );
}

function drawLineClearEffect(time: number): void {
  if (!lineClearEffect) return;

  const elapsed = time - lineClearEffect.startedAt;

  if (elapsed >= 700) {
    lineClearEffect = null;
    return;
  }

  const flashOpacity = Math.max(0, 1 - elapsed / 180);

  if (flashOpacity > 0) {
    context.fillStyle = `rgba(197, 164, 255, ${flashOpacity * 0.72})`;
    lineClearEffect.rows.forEach((y) => {
      context.fillRect(0, y * CELL, gameCanvas.width, CELL);
    });
  }

  const seconds = elapsed / 1000;
  const particleOpacity = 1 - elapsed / 700;

  lineClearEffect.particles.forEach((particle) => {
    const x = (particle.x + particle.vx * seconds) * CELL;
    const y = (particle.y + particle.vy * seconds + 4 * seconds * seconds) * CELL;

    if (y < 0 || y > gameCanvas.height) return;

    context.globalAlpha = particleOpacity;
    context.fillStyle = COLORS[particle.type][0];
    context.fillRect(x, y, 4, 4);
  });

  context.globalAlpha = 1;
}

function drawPreview(
  ctx: CanvasRenderingContext2D,
  types: (PieceType | null)[],
  slots: number
): void {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#111622';
  ctx.fillRect(0, 0, width, height);

  const slotHeight = height / slots;

  types.slice(0, slots).forEach((type, index) => {
    if (!type) return;

    const matrix = getPieceShape(type);
    const tile = Math.min(
      20,
      (width - 28) / Math.max(matrix[0].length, matrix.length)
    );

    const shapeWidth = matrix[0].length * tile;
    const shapeHeight = matrix.length * tile;
    const startX = (width - shapeWidth) / 2;
    const startY = index * slotHeight + (slotHeight - shapeHeight) / 2;

    matrix.forEach((row, y) =>
      row.forEach((value, x) => {
        if (value) {
          paintBlock(
            ctx,
            type,
            startX + x * tile,
            startY + y * tile,
            tile
          );
        }
      })
    );

    if (index > 0) {
      ctx.strokeStyle = 'rgba(145, 163, 194, 0.09)';
      ctx.beginPath();
      ctx.moveTo(14, index * slotHeight);
      ctx.lineTo(width - 14, index * slotHeight);
      ctx.stroke();
    }
  });
}

function render(time: number): void {
  if (!paused && !gameOver) {
    const gravityDirection = getGravityDirection(gravityFlipped);
    const elapsedMs = playedTimeMs + Math.max(0, time - playSegmentStartedAt);
    const slowMotionActive = elapsedMs < slowMotionUntil;
    slowMotionStatus.hidden = !slowMotionActive;

    eventScheduler.update(elapsedMs);

    if (
      wandererEnabled &&
      time - lastWandererStep >= WANDERER_STEP_INTERVAL_MS
    ) {
      const step = advanceWanderer(wanderer, board, wandererHealth);
      wanderer = step.wanderer;
      wandererHealth = step.health;
      lastWandererStep = time;
      const collectedGems = collectWandererGems(wanderer, board);
      if (collectedGems > 0) {
        bonusItemsCollected += collectedGems;
        updateStats();
      }

      if (step.lostLife) updateWandererLives();
      if (wandererHealth.lives === 0) finishGame();

      if (!gameOver && hasReachedExit(wanderer, exitDoor)) {
        score += getWandererStageReward(wandererStage);
        wandererStage += 1;
        exitDoor = createExitDoor(exitRandom, wanderer, wandererStage);
        stageCelebrationUntil = time + 1200;
        updateStats();
      }
    }

    if (
      !gameOver &&
      shapeshifterEnabled &&
      active.type !== 'G' &&
      time - shapeShiftStartedAt >= SHAPESHIFT_INTERVAL_MS
    ) {
      const shifted = shapeshiftPiece(active, board, random, gravityDirection);
      if (shifted !== active) {
        active = shifted;
        lockStartedAt = null;
      }
      shapeShiftStartedAt = time;
    }

    if (time - lastStatsUpdate >= 1000) {
      updateStats();
      lastStatsUpdate = time;
    }

    const interval = getDropInterval(level, slowMotionActive);

    if (!gameOver && time - lastDrop >= interval) {
      if (!move(0, gravityDirection) && !lockDelayEnabled) lockPiece();
      lastDrop = time;
    }

    if (!gameOver && lockDelayEnabled) {
      const delay = updateLockDelay(
        collision(active, board, 0, gravityDirection, active.matrix, gravityDirection),
        lockStartedAt,
        time,
      );
      lockStartedAt = delay.startedAt;
      if (delay.shouldLock) lockPiece();
    }
  }

  drawBoard(time);
  drawLineClearEffect(time);
  drawPreview(holdContext, [held], 1);
  drawPreview(nextContext, upcoming.slice(0, 5), 5);

  animationFrame = requestAnimationFrame(render);
}

function handleKey(event: KeyboardEvent): void {
  const key = event.key.toLowerCase();

  if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' '].includes(key)) {
    event.preventDefault();
  }

  if (key === 'p' || key === 'escape') {
    togglePause();
    return;
  }

  if (paused || gameOver) {
    if (key === 'enter' && gameOver) restart();
    return;
  }

  switch (key) {
    case 'arrowleft':
    case 'a':
      move(-1, 0);
      break;

    case 'arrowright':
    case 'd':
      move(1, 0);
      break;

    case 'arrowdown':
    case 's':
      softDrop();
      break;

    case 'arrowup':
    case 'x':
    case 'w':
      rotateActive();
      break;

    case ' ':
      hardDrop();
      break;

    case 'c':
    case 'shift':
      holdPiece();
      break;

    case 'v':
      activateSlowMotion();
      break;

    case 'z':
      activateBottomRowZap();
      break;
  }
}

window.addEventListener('keydown', handleKey);

document.querySelector('#restart-button')?.addEventListener('click', restart);
document.querySelector('[data-action="left"]')?.addEventListener('click', () => move(-1, 0));
document.querySelector('[data-action="right"]')?.addEventListener('click', () => move(1, 0));
document.querySelector('[data-action="down"]')?.addEventListener('click', softDrop);
document.querySelector('[data-action="rotate"]')?.addEventListener('click', rotateActive);
document.querySelector('[data-action="drop"]')?.addEventListener('click', hardDrop);
document.querySelector('[data-action="hold"]')?.addEventListener('click', holdPiece);
document.querySelector('[data-action="slow-motion"]')?.addEventListener('click', activateSlowMotion);
document.querySelector('[data-action="bottom-row-zap"]')?.addEventListener('click', activateBottomRowZap);

updateStats();
fillUpcoming();
lastDrop = performance.now();
animationFrame = requestAnimationFrame(render);

window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame));
