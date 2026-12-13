const RUNES = ['◇', '△', '○', '□', '✦', '⌁', '⬡', '☽'];
const SLOTS = 8;
const CX = 260;
const CY = 260;

const board = document.getElementById('board');
const targetCanvas = document.getElementById('target');
const bctx = board.getContext('2d');
const tctx = targetCanvas.getContext('2d');

const levelEl = document.getElementById('level');
const totalEl = document.getElementById('total');
const movesEl = document.getElementById('moves');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const hintBtn = document.getElementById('hint');
const resetBtn = document.getElementById('reset');
const nextBtn = document.getElementById('next');

const TOTAL_LEVELS = 12;

/** @type {{goal:number[], rings:number[], moves:number, solved:boolean, level:number, score:number}[]} */
const puzzles = [];

let puzzle;
let score = 0;

function seeded(level, salt) {
  const x = Math.sin(level * 12.989 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildPuzzle(level) {
  const goal = [0, 0, 0].map((_, ring) => Math.floor(seeded(level, ring + 1) * SLOTS));
  const rings = goal.map((g, ring) => {
    let off = g;
    const twists = 1 + Math.floor(seeded(level, ring + 4) * 5);
    off = (off + twists) % SLOTS;
    if (ring > 0 && off === goal[ring]) off = (off + 2) % SLOTS;
    return off;
  });
  return { goal, rings, moves: 0, solved: false, level, score: 0 };
}

for (let i = 0; i < TOTAL_LEVELS; i++) puzzles.push(buildPuzzle(i + 1));
totalEl.textContent = String(TOTAL_LEVELS);

function loadLevel(idx) {
  puzzle = JSON.parse(JSON.stringify(puzzles[idx]));
  puzzle.moves = 0;
  puzzle.solved = false;
  levelEl.textContent = String(idx + 1);
  movesEl.textContent = '0';
  nextBtn.hidden = true;
  statusEl.textContent = 'Click a ring to rotate it one step clockwise.';
  draw();
}

function aligned() {
  return puzzle.rings.every((r, i) => r === puzzle.goal[i]);
}

function ringAt(x, y) {
  const dx = x - CX;
  const dy = y - CY;
  const d = Math.hypot(dx, dy);
  if (d < 70) return 0;
  if (d < 145) return 1;
  if (d < 210) return 2;
  return -1;
}

function drawRing(ctx, cx, cy, radius, offset, goalOffset, compact) {
  const slotRad = (Math.PI * 2) / SLOTS;
  for (let i = 0; i < SLOTS; i++) {
    const ang = i * slotRad - Math.PI / 2 + offset * slotRad;
    const x = cx + Math.cos(ang) * radius;
    const y = cy + Math.sin(ang) * radius;
    const match = ((i + offset) % SLOTS) === goalOffset;
    ctx.beginPath();
    ctx.arc(x, y, compact ? 10 : 16, 0, Math.PI * 2);
    ctx.fillStyle = match ? '#5dffa8' : '#3d2f66';
    ctx.fill();
    ctx.strokeStyle = match ? '#c6ffe2' : '#7a6ad8';
    ctx.lineWidth = compact ? 1.5 : 2;
    ctx.stroke();
    ctx.fillStyle = '#f4eeff';
    ctx.font = compact ? '11px system-ui' : '18px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(RUNES[i], x, y + (compact ? 0 : 1));
  }
  ctx.strokeStyle = '#4a3d78';
  ctx.lineWidth = compact ? 3 : 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function drawTarget() {
  tctx.clearRect(0, 0, 200, 200);
  const cx = 100;
  const cy = 100;
  [52, 36, 22].forEach((r, ring) => {
    drawRing(tctx, cx, cy, r, puzzle.goal[ring], puzzle.goal[ring], true);
  });
  tctx.fillStyle = '#ffb347';
  for (let ring = 0; ring < 3; ring++) {
    const rad = [52, 36, 22][ring];
    const ang = -Math.PI / 2;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    tctx.beginPath();
    tctx.moveTo(x - 4, y - 8);
    tctx.lineTo(x + 4, y - 8);
    tctx.lineTo(x, y);
    tctx.fill();
  }
}

function draw() {
  bctx.clearRect(0, 0, board.width, board.height);
  const grd = bctx.createRadialGradient(CX, CY, 20, CX, CY, 240);
  grd.addColorStop(0, '#221a38');
  grd.addColorStop(1, '#0c0914');
  bctx.fillStyle = grd;
  bctx.beginPath();
  bctx.arc(CX, CY, 248, 0, Math.PI * 2);
  bctx.fill();

  const radii = [175, 115, 68];
  for (let ring = 2; ring >= 0; ring--) {
    drawRing(bctx, CX, CY, radii[ring], puzzle.rings[ring], puzzle.goal[ring], false);
  }

  bctx.fillStyle = '#ffb347';
  bctx.font = '13px system-ui';
  bctx.textAlign = 'center';
  bctx.fillText('ALIGN RUNES TO TOP', CX, CY - 4);

  drawTarget();
}

function rotate(ring) {
  if (puzzle.solved) return;
  puzzle.rings[ring] = (puzzle.rings[ring] + 1) % SLOTS;
  puzzle.moves += 1;
  movesEl.textContent = String(puzzle.moves);
  if (aligned()) {
    puzzle.solved = true;
    const bonus = Math.max(10, 120 - puzzle.moves * 8);
    score += 50 + bonus;
    scoreEl.textContent = String(score);
    statusEl.textContent = `Sigil locked! +${50 + bonus} points. ${puzzle.level < TOTAL_LEVELS ? 'Take the next puzzle.' : 'Full carousel cleared!'}`;
    nextBtn.hidden = puzzle.level >= TOTAL_LEVELS;
  } else {
    statusEl.textContent = `Ring ${ring + 1} rotated. ${8 - puzzle.moves % 8} taps from a perfect rhythm bonus.`;
  }
  draw();
}

board.addEventListener('click', (e) => {
  const rect = board.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * board.width;
  const y = ((e.clientY - rect.top) / rect.height) * board.height;
  const ring = ringAt(x, y);
  if (ring >= 0) rotate(ring);
});

hintBtn.addEventListener('click', () => {
  if (puzzle.solved) return;
  const bad = puzzle.rings.findIndex((r, i) => r !== puzzle.goal[i]);
  if (bad < 0) return;
  const need = (puzzle.goal[bad] - puzzle.rings[bad] + SLOTS) % SLOTS;
  score = Math.max(0, score - 30);
  scoreEl.textContent = String(score);
  statusEl.textContent = `Hint: ring ${bad + 1} needs ${need} clockwise step${need === 1 ? '' : 's'} (−30 score).`;
});

resetBtn.addEventListener('click', () => loadLevel(puzzle.level - 1));

nextBtn.addEventListener('click', () => {
  if (puzzle.level < TOTAL_LEVELS) loadLevel(puzzle.level);
});

loadLevel(0);