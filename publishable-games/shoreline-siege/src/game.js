const PATH = [
  { x: 0, y: 300 },
  { x: 140, y: 300 },
  { x: 200, y: 220 },
  { x: 320, y: 180 },
  { x: 460, y: 200 },
  { x: 560, y: 280 },
  { x: 680, y: 260 },
  { x: 800, y: 140 },
];

const PADS = [
  { x: 90, y: 250 },
  { x: 175, y: 165 },
  { x: 280, y: 140 },
  { x: 400, y: 150 },
  { x: 520, y: 220 },
  { x: 620, y: 210 },
  { x: 720, y: 190 },
];

const TYPES = {
  archer: { cost: 40, range: 110, dmg: 14, rate: 0.55, color: '#8fd18f', name: 'Longbow' },
  cannon: { cost: 70, range: 95, dmg: 32, rate: 1.1, splash: 36, color: '#ff9f6b', name: 'Mortar' },
  frost: { cost: 55, range: 100, dmg: 8, rate: 0.7, slow: 0.45, color: '#7ec8ff', name: 'Totem' },
};

const WAVES = [
  { count: 6, hp: 42, speed: 55, reward: 9, gap: 0.9 },
  { count: 8, hp: 55, speed: 60, reward: 10, gap: 0.8 },
  { count: 10, hp: 70, speed: 58, reward: 11, gap: 0.75 },
  { count: 12, hp: 88, speed: 65, reward: 12, gap: 0.7 },
  { count: 10, hp: 110, speed: 72, reward: 14, gap: 0.65 },
  { count: 14, hp: 95, speed: 80, reward: 13, gap: 0.6 },
  { count: 16, hp: 130, speed: 68, reward: 15, gap: 0.55 },
  { count: 1, hp: 900, speed: 42, reward: 120, gap: 0, boss: true },
];

const canvas = document.getElementById('field');
const ctx = canvas.getContext('2d');
const goldEl = document.getElementById('gold');
const livesEl = document.getElementById('lives');
const waveEl = document.getElementById('wave');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('start-wave');
const speedBtn = document.getElementById('speed');

let pick = 'archer';
let gold = 120;
let lives = 18;
let waveIdx = 0;
let speed = 1;
let waveActive = false;
let spawnTimer = 0;
let spawnLeft = 0;
let waveCfg = null;
/** @type {{path:number, hp:number, max:number, speed:number, slow:number, reward:number, boss?:boolean}[]} */
let enemies = [];
/** @type {{pad:number, type:string, level:number, cd:number}[]} */
let towers = [];
/** @type {{x:number,y:number,vx:number,vy:number,dmg:number,life:number,splash?:number,slow?:number}[]} */
let shots = [];

document.querySelectorAll('.pick').forEach((btn) => {
  btn.addEventListener('click', () => {
    pick = btn.dataset.type;
    document.querySelectorAll('.pick').forEach((b) => b.classList.toggle('active', b === btn));
    statusEl.textContent = `Selected ${TYPES[pick].name}. Click a sand pad on the beach.`;
  });
});

startBtn.addEventListener('click', () => {
  if (waveActive || waveIdx >= WAVES.length) return;
  waveActive = true;
  waveCfg = WAVES[waveIdx];
  spawnLeft = waveCfg.count;
  spawnTimer = 0.2;
  statusEl.textContent = waveCfg.boss ? 'Boss flagship approaching!' : `Wave ${waveIdx + 1} — hold the line!`;
  startBtn.disabled = true;
});

speedBtn.addEventListener('click', () => {
  speed = speed === 1 ? 2 : 1;
  speedBtn.textContent = `Speed ×${speed}`;
});

canvas.addEventListener('click', (e) => {
  const { x, y } = canvasCoords(e);
  const pad = nearestPad(x, y, 28);
  if (pad < 0) return;
  const existing = towers.find((t) => t.pad === pad);
  if (existing) {
    if (existing.type !== pick) {
      statusEl.textContent = 'That pad already holds a different tower.';
      return;
    }
    const upCost = 25;
    if (gold < upCost) return;
    gold -= upCost;
    existing.level += 1;
    statusEl.textContent = `Upgraded to level ${existing.level}.`;
  } else {
    const cost = TYPES[pick].cost;
    if (gold < cost) {
      statusEl.textContent = 'Not enough gold.';
      return;
    }
    gold -= cost;
    towers.push({ pad, type: pick, level: 1, cd: 0 });
    statusEl.textContent = `${TYPES[pick].name} built.`;
  }
  syncHud();
});

function canvasCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}

function nearestPad(x, y, maxD) {
  let best = -1;
  let d0 = maxD;
  PADS.forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < d0) {
      d0 = d;
      best = i;
    }
  });
  return best;
}

function syncHud() {
  goldEl.textContent = String(gold);
  livesEl.textContent = String(lives);
  waveEl.textContent = String(Math.min(waveIdx + 1, WAVES.length));
}

function pathLength() {
  let len = 0;
  for (let i = 1; i < PATH.length; i++) {
    len += Math.hypot(PATH[i].x - PATH[i - 1].x, PATH[i].y - PATH[i - 1].y);
  }
  return len;
}

const PATH_LEN = pathLength();

function pointOnPath(dist) {
  let left = dist;
  for (let i = 1; i < PATH.length; i++) {
    const a = PATH[i - 1];
    const b = PATH[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= seg) {
      const t = left / seg;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    left -= seg;
  }
  return { ...PATH[PATH.length - 1] };
}

function spawnEnemy() {
  const w = waveCfg;
  enemies.push({
    path: 0,
    hp: w.hp * (w.boss ? 1 : 1),
    max: w.hp,
    speed: w.speed * (w.boss ? 1 : 1),
    slow: 1,
    reward: w.reward,
    boss: !!w.boss,
  });
}

function endWaveIfClear() {
  if (!waveActive || spawnLeft > 0 || enemies.length) return;
  waveActive = false;
  waveIdx += 1;
  gold += 30;
  if (waveIdx >= WAVES.length) {
    statusEl.textContent = 'Village saved! Replay by refreshing the page.';
    startBtn.disabled = true;
  } else {
    statusEl.textContent = `Wave ${waveIdx} cleared — +30 gold bonus. Upgrade pads, then start the next wave.`;
    startBtn.disabled = false;
  }
  syncHud();
}

function hitEnemy(e, dmg, slow) {
  e.hp -= dmg;
  if (slow) e.slow = Math.min(e.slow, slow);
  if (e.hp <= 0) {
    gold += e.reward;
    syncHud();
    return true;
  }
  return false;
}

function step(dt) {
  const tdt = dt * speed;

  if (waveActive && spawnLeft > 0) {
    spawnTimer -= tdt;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnLeft -= 1;
      spawnTimer = waveCfg.gap || 0.5;
    }
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.path += e.speed * e.slow * tdt;
    if (e.path >= PATH_LEN) {
      enemies.splice(i, 1);
      lives -= e.boss ? 5 : 1;
      syncHud();
      if (lives <= 0) {
        statusEl.textContent = 'Raiders reached the fire. Refresh to try again.';
        waveActive = false;
        startBtn.disabled = true;
      }
      continue;
    }
  }

  for (const tower of towers) {
    tower.cd -= tdt;
    if (tower.cd > 0) continue;
    const spec = TYPES[tower.type];
    const pad = PADS[tower.pad];
    const range = spec.range + tower.level * 8;
    let target = null;
    let best = -1;
    for (const e of enemies) {
      const p = pointOnPath(e.path);
      const d = Math.hypot(p.x - pad.x, p.y - pad.y);
      if (d <= range && e.path > best) {
        best = e.path;
        target = { e, p };
      }
    }
    if (!target) continue;
    tower.cd = spec.rate / (1 + tower.level * 0.08);
    const dmg = spec.dmg + tower.level * 6;
    shots.push({
      x: pad.x,
      y: pad.y,
      vx: (target.p.x - pad.x) * 3,
      vy: (target.p.y - pad.y) * 3,
      dmg,
      life: 0.35,
      splash: spec.splash,
      slow: spec.slow,
    });
  }

  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.life -= tdt;
    s.x += s.vx * tdt;
    s.y += s.vy * tdt;
    if (s.life <= 0) {
      shots.splice(i, 1);
      continue;
    }
    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      const p = pointOnPath(e.path);
      const d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d > (s.splash || 14)) continue;
      if (s.splash) {
        enemies.forEach((en, k) => {
          const pe = pointOnPath(en.path);
          if (Math.hypot(pe.x - s.x, pe.y - s.y) < s.splash && hitEnemy(en, s.dmg, s.slow)) enemies.splice(k, 1);
        });
      } else if (hitEnemy(e, s.dmg, s.slow)) {
        enemies.splice(j, 1);
      }
      shots.splice(i, 1);
      break;
    }
  }

  endWaveIfClear();
}

function drawPath() {
  ctx.strokeStyle = '#6b4f35';
  ctx.lineWidth = 44;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(PATH[0].x, PATH[0].y);
  for (let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x, PATH[i].y);
  ctx.stroke();
  ctx.strokeStyle = '#a88458';
  ctx.lineWidth = 26;
  ctx.stroke();
}

function draw() {
  const sea = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sea.addColorStop(0, '#3d8cb5');
  sea.addColorStop(0.35, '#c9a86c');
  sea.addColorStop(1, '#b99660');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPath();

  ctx.fillStyle = '#ff6b3d';
  ctx.beginPath();
  ctx.arc(780, 120, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe8a8';
  ctx.font = '11px system-ui';
  ctx.fillText('VILLAGE', 748, 150);

  for (const [i, pad] of PADS.entries()) {
    const occupied = towers.some((t) => t.pad === i);
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, 22, 0, Math.PI * 2);
    ctx.fillStyle = occupied ? '#5a4634' : 'rgba(255,230,150,0.35)';
    ctx.fill();
    ctx.strokeStyle = occupied ? '#3a2d20' : '#fff2c4';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const tower of towers) {
    const pad = PADS[tower.pad];
    const spec = TYPES[tower.type];
    ctx.fillStyle = spec.color;
    ctx.beginPath();
    ctx.arc(pad.x, pad.y, 14 + tower.level * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#102030';
    ctx.font = 'bold 11px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(String(tower.level), pad.x, pad.y + 4);
    ctx.textAlign = 'left';
  }

  for (const e of enemies) {
    const p = pointOnPath(e.path);
    const r = e.boss ? 18 : 11;
    ctx.fillStyle = e.boss ? '#4a2c52' : '#2a3d55';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    const w = 24;
    ctx.fillStyle = '#1d2b38';
    ctx.fillRect(p.x - w / 2, p.y - r - 10, w, 4);
    ctx.fillStyle = '#6cf08a';
    ctx.fillRect(p.x - w / 2, p.y - r - 10, w * (e.hp / e.max), 4);
  }

  for (const s of shots) {
    ctx.fillStyle = '#fff8e6';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  step(dt);
  draw();
  requestAnimationFrame(frame);
}

syncHud();
requestAnimationFrame(frame);